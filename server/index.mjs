import { createServer } from "node:http";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { appendFile, mkdir, readFile, readdir, rename, rm, unlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PORT = Number(process.env.PORT ?? 3210);
const SERVER_DIR = dirname(fileURLToPath(import.meta.url));
const FEEDBACK_DIR = join(SERVER_DIR, "feedback");
const DATA_DIR = join(SERVER_DIR, "data");
const SAVES_DIR = join(DATA_DIR, "saves");
const ACCOUNTS_FILE = join(DATA_DIR, "accounts.json");
const SESSIONS_FILE = join(DATA_DIR, "sessions.json");
// Vom Betreiber lesbare Zugangsliste (nur lokal!): Benutzername : Passwort.
// Dient dazu, vergessene Passwörter nachschlagen zu können. NICHT committen
// (steht in der .gitignore) und nicht ins Internet stellen.
const PASSWORDS_FILE = join(DATA_DIR, "passwoerter.txt");
const MAX_BODY_BYTES = 64 * 1024;
const MAX_SAVE_BYTES = 1024 * 1024;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
// Spielstand-Snapshots: alle 2 Minuten wird der vorherige Hauptstand in die
// rotierenden Backups (bak1..bak3) geschoben; ältere fliegen raus.
const SAVE_SNAPSHOT_INTERVAL_MS = 2 * 60 * 1000;
const SAVE_BACKUP_COUNT = 3;
const lastSnapshotAt = new Map();
const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;
// Testkonten erscheinen nicht auf der Bestenliste
const LEADERBOARD_EXCLUDED_USER_KEYS = new Set(["dev_tests"]);

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function sendJson(res, status, payload) {
  res.writeHead(status, { "Content-Type": "application/json", ...CORS_HEADERS });
  res.end(JSON.stringify(payload));
}

/** Menschenlesbares Format für die gespeicherten Meldungen. */
function formatFeedback({ receivedAt, text, meta }) {
  const date = new Date(receivedAt).toLocaleString("de-DE");
  const metaLines = Object.entries(meta).map(
    ([key, value]) => `  ${key.padEnd(11)}: ${String(value)}`,
  );

  return [
    "==============================================",
    ` FEEDBACK · ${date}`,
    "==============================================",
    ...metaLines,
    "----------------------------------------------",
    text || "(kein Text)",
    "==============================================",
    "",
  ].join("\r\n");
}

function readBody(req, maxBytes = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error("Body zu groß"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

// ---------- Konten & Spielstände (lokaler Server-Speicher) ----------

async function readJsonFile(file, fallback) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch {
    return fallback;
  }
}

async function writeJsonFile(file, value) {
  await mkdir(dirname(file), { recursive: true });
  const tmp = `${file}.tmp-${process.pid}`;
  await writeFile(tmp, JSON.stringify(value), "utf8");
  await rename(tmp, file);
}

/** Zugang in der Betreiber-Datei festhalten (eine Zeile pro Konto). */
async function appendPasswordEntry(username, password) {
  await mkdir(DATA_DIR, { recursive: true });
  await appendFile(PASSWORDS_FILE, `${username} : ${password}\r\n`, "utf8");
}

/** Zeile eines gelöschten Kontos aus der Betreiber-Datei entfernen. */
async function removePasswordEntry(username) {
  try {
    const raw = await readFile(PASSWORDS_FILE, "utf8");
    const lines = raw
      .split(/\r?\n/)
      .filter((line) => line && !line.startsWith(`${username} :`));
    await writeFile(
      PASSWORDS_FILE,
      lines.length > 0 ? `${lines.join("\r\n")}\r\n` : "",
      "utf8",
    );
  } catch {
    // Datei existiert noch nicht – nichts zu tun
  }
}

function hashPassword(password, salt) {
  return scryptSync(password, salt, 64).toString("hex");
}

async function loadAccounts() {
  return readJsonFile(ACCOUNTS_FILE, {});
}

async function loadSessions() {
  const sessions = await readJsonFile(SESSIONS_FILE, {});
  const now = Date.now();
  for (const [token, session] of Object.entries(sessions)) {
    if (!session || typeof session.expiresAt !== "number" || session.expiresAt < now) {
      delete sessions[token];
    }
  }
  return sessions;
}

async function createSession(userKey) {
  const sessions = await loadSessions();
  const token = randomBytes(32).toString("hex");
  sessions[token] = { userKey, expiresAt: Date.now() + SESSION_TTL_MS };
  await writeJsonFile(SESSIONS_FILE, sessions);
  return token;
}

async function sessionUserKey(req) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;
  const sessions = await loadSessions();
  return sessions[token]?.userKey ?? null;
}

function saveDirFor(userKey) {
  return join(SAVES_DIR, userKey);
}

function saveFileFor(userKey) {
  return join(saveDirFor(userKey), `${userKey}.json`);
}

/**
 * Benutzer-Ordner anlegen und alte flache Dateien (`saves/<user>.json[.bakN]`)
 * einmalig in den eigenen Ordner verschieben.
 */
async function ensureSaveDir(userKey) {
  const dir = saveDirFor(userKey);
  await mkdir(dir, { recursive: true });
  const target = saveFileFor(userKey);
  await rename(join(SAVES_DIR, `${userKey}.json`), target).catch(() => {});
  for (let i = 1; i <= SAVE_BACKUP_COUNT; i++) {
    await rename(
      join(SAVES_DIR, `${userKey}.json.bak${i}.json`),
      `${target}.bak${i}.json`,
    ).catch(() => {});
  }
  await unlink(join(SAVES_DIR, `${userKey}.json.bak`)).catch(() => {});
}

async function handleAuth(req, res, url) {
  const accounts = await loadAccounts();

  if (url.pathname === "/api/auth/register" && req.method === "POST") {
    const body = JSON.parse((await readBody(req)) || "{}");
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!USERNAME_PATTERN.test(username)) {
      sendJson(res, 400, { error: "Benutzername: 3–20 Zeichen, nur Buchstaben, Zahlen und _." });
      return true;
    }
    if (password.length < 6) {
      sendJson(res, 400, { error: "Passwort braucht mindestens 6 Zeichen." });
      return true;
    }

    const userKey = username.toLowerCase();
    if (accounts[userKey]) {
      sendJson(res, 409, { error: "Benutzername ist bereits vergeben." });
      return true;
    }

    const salt = randomBytes(16).toString("hex");
    accounts[userKey] = {
      username,
      salt,
      passwordHash: hashPassword(password, salt),
      createdAt: Date.now(),
    };
    await writeJsonFile(ACCOUNTS_FILE, accounts);
    await appendPasswordEntry(username, password);
    const token = await createSession(userKey);
    sendJson(res, 201, {
      ok: true,
      token,
      username,
      userKey,
      createdAt: accounts[userKey].createdAt,
    });
    return true;
  }

  if (url.pathname === "/api/auth/login" && req.method === "POST") {
    const body = JSON.parse((await readBody(req)) || "{}");
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const userKey = username.toLowerCase();
    const account = accounts[userKey];

    const fail = () => sendJson(res, 401, { error: "Benutzername oder Passwort falsch." });
    if (!account) {
      fail();
      return true;
    }
    const candidate = Buffer.from(hashPassword(password, account.salt), "hex");
    const stored = Buffer.from(account.passwordHash, "hex");
    if (candidate.length !== stored.length || !timingSafeEqual(candidate, stored)) {
      fail();
      return true;
    }

    const token = await createSession(userKey);
    sendJson(res, 200, {
      ok: true,
      token,
      username: account.username,
      userKey,
      createdAt: account.createdAt,
    });
    return true;
  }

  if (url.pathname === "/api/auth/me" && req.method === "GET") {
    const userKey = await sessionUserKey(req);
    const account = userKey ? accounts[userKey] : null;
    if (!account) {
      sendJson(res, 401, { error: "nicht angemeldet" });
      return true;
    }
    sendJson(res, 200, {
      ok: true,
      username: account.username,
      userKey,
      createdAt: account.createdAt,
    });
    return true;
  }

  if (url.pathname === "/api/auth/logout" && req.method === "POST") {
    const header = req.headers.authorization ?? "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (token) {
      const sessions = await loadSessions();
      delete sessions[token];
      await writeJsonFile(SESSIONS_FILE, sessions);
    }
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (url.pathname === "/api/auth/me" && req.method === "DELETE") {
    const userKey = await sessionUserKey(req);
    if (!userKey) {
      sendJson(res, 401, { error: "nicht angemeldet" });
      return true;
    }
    const displayName = accounts[userKey].username;
    delete accounts[userKey];
    await writeJsonFile(ACCOUNTS_FILE, accounts);
    await removePasswordEntry(displayName);
    const sessions = await loadSessions();
    for (const [token, session] of Object.entries(sessions)) {
      if (session.userKey === userKey) delete sessions[token];
    }
    await writeJsonFile(SESSIONS_FILE, sessions);
    await rm(saveDirFor(userKey), { recursive: true, force: true }).catch(() => {});
    await unlink(join(SAVES_DIR, `${userKey}.json`)).catch(() => {});
    await unlink(join(SAVES_DIR, `${userKey}.json.bak`)).catch(() => {});
    sendJson(res, 200, { ok: true });
    return true;
  }

  if (url.pathname === "/api/save" && req.method === "GET") {
    const userKey = await sessionUserKey(req);
    if (!userKey) {
      sendJson(res, 401, { error: "nicht angemeldet" });
      return true;
    }
    try {
      await ensureSaveDir(userKey);
      const raw = await readFile(saveFileFor(userKey), "utf8");
      res.writeHead(200, { "Content-Type": "application/json", ...CORS_HEADERS });
      res.end(raw);
    } catch {
      sendJson(res, 404, { error: "kein Spielstand" });
    }
    return true;
  }

  if (url.pathname === "/api/save" && req.method === "PUT") {
    const userKey = await sessionUserKey(req);
    if (!userKey) {
      sendJson(res, 401, { error: "nicht angemeldet" });
      return true;
    }
    const raw = await readBody(req, MAX_SAVE_BYTES);
    const parsed = JSON.parse(raw || "{}");
    if (!parsed || typeof parsed !== "object" || !parsed.state || typeof parsed.state !== "object") {
      sendJson(res, 400, { error: "ungültiger Spielstand" });
      return true;
    }

    await ensureSaveDir(userKey);
    const target = saveFileFor(userKey);

    // Snapshot alle 2 Minuten rotieren: bak3 <- bak2 <- bak1 <- Hauptstand
    if (!lastSnapshotAt.has(userKey)) {
      let baseline = 0;
      try {
        const existing = JSON.parse(await readFile(target, "utf8"));
        baseline = existing.savedAt ?? 0;
      } catch {
        // noch kein Spielstand vorhanden
      }
      lastSnapshotAt.set(userKey, baseline);
    }
    const now = Date.now();
    if (now - (lastSnapshotAt.get(userKey) ?? 0) >= SAVE_SNAPSHOT_INTERVAL_MS) {
      for (let i = SAVE_BACKUP_COUNT; i >= 2; i--) {
        await rename(`${target}.bak${i - 1}.json`, `${target}.bak${i}.json`).catch(() => {});
      }
      await rename(target, `${target}.bak1.json`).catch(() => {});
      lastSnapshotAt.set(userKey, now);
    }

    const tmp = `${target}.tmp-${process.pid}`;
    await writeFile(tmp, raw, "utf8");
    await rename(tmp, target);
    sendJson(res, 200, { ok: true, savedAt: parsed.savedAt ?? Date.now() });
    return true;
  }

  if (url.pathname === "/api/leaderboard" && req.method === "GET") {
    const userKey = await sessionUserKey(req);
    if (!userKey) {
      sendJson(res, 401, { error: "nicht angemeldet" });
      return true;
    }

    const entries = [];
    for (const [key, account] of Object.entries(accounts)) {
      if (LEADERBOARD_EXCLUDED_USER_KEYS.has(key)) continue;
      let zone = 0;
      let travels = 0;
      try {
        await ensureSaveDir(key);
        const parsed = JSON.parse(await readFile(saveFileFor(key), "utf8"));
        const savedState = parsed.state ?? {};
        zone = Math.max(savedState.stats?.highestZone ?? 0, savedState.maxZone ?? 0);
        travels = savedState.cityIndex ?? 0;
      } catch {
        // noch kein Spielstand gespeichert
      }
      entries.push({
        username: account.username,
        zone,
        travels,
        title: typeof savedState.profileTitle === "string" ? savedState.profileTitle : "",
        favoriteHeroId:
          typeof savedState.favoriteHeroId === "string" ? savedState.favoriteHeroId : "",
      });
    }

    entries.sort(
      (a, b) =>
        b.zone - a.zone || b.travels - a.travels || a.username.localeCompare(b.username),
    );
    sendJson(res, 200, {
      entries: entries.slice(0, 50).map((entry, index) => ({ rank: index + 1, ...entry })),
    });
    return true;
  }

  return false;
}

const server = createServer(async (req, res) => {
  try {
    if (req.method === "OPTIONS") {
      res.writeHead(204, CORS_HEADERS);
      res.end();
      return;
    }

    const url = new URL(req.url ?? "/", `http://${req.headers.host}`);

    if (await handleAuth(req, res, url)) return;

    if (url.pathname === "/api/feedback" && req.method === "POST") {
      const raw = await readBody(req);
      const body = JSON.parse(raw || "{}");

      const text = typeof body.text === "string" ? body.text.slice(0, 10000) : "";
      const meta = body.meta && typeof body.meta === "object" ? body.meta : {};

      await mkdir(FEEDBACK_DIR, { recursive: true });
      const receivedAt = new Date().toISOString();
      const file = join(
        FEEDBACK_DIR,
        `feedback-${receivedAt.replace(/[:.]/g, "-")}.txt`,
      );
      await writeFile(file, formatFeedback({ receivedAt, text, meta }), "utf8");

      console.log(`Feedback empfangen → ${file}`);
      sendJson(res, 201, { ok: true });
      return;
    }

    if (url.pathname === "/api/feedback" && req.method === "GET") {
      const files = await readdir(FEEDBACK_DIR).catch(() => []);
      sendJson(res, 200, { count: files.length, files });
      return;
    }

    sendJson(res, 404, { error: "not found" });
  } catch (error) {
    sendJson(res, 400, {
      error: error instanceof Error ? error.message : "bad request",
    });
  }
});

server.listen(PORT, () => {
  console.log(`Feedback-Server läuft auf http://localhost:${PORT}`);
  console.log(`Meldungen landen in: ${FEEDBACK_DIR}`);
});
