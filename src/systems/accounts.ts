import type { StorageLike } from "./save";

/**
 * Konto-System über den lokalen Spiel-Server (Port 3210):
 * Konten und Passwort-Hashes liegen serverseitig (scrypt), der Client
 * hält nur ein Session-Token im Browser-Speicher. Spielstände werden
 * zusätzlich pro Konto serverseitig gespeichert und synchronisiert.
 */

export interface StoredSession {
  token: string;
  /** Anzeige-Benutzername. */
  username: string;
  /** Kleingeschriebener Schlüssel (für Speicher-Namensräume/Dateien). */
  userKey: string;
  /** Registrierungs-Zeitstempel (ms), für die Mitgliedsdauer im Profil. */
  createdAt?: number;
}

export type AuthResult =
  | { ok: true; session: StoredSession }
  | { ok: false; message: string };

const SESSION_KEY = "gotc-session-v1";

export const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;
export const MIN_PASSWORD_LENGTH = 6;

type FetchFn = typeof fetch;

/** Basis-URL des Spiel-Servers (Feedback-/Account-API). */
export function apiOrigin(): string {
  const envUrl = import.meta.env?.VITE_FEEDBACK_API as string | undefined;
  if (envUrl) {
    try {
      return new URL(envUrl).origin;
    } catch {
      // unten Fallback
    }
  }
  if (typeof location !== "undefined") {
    return `${location.protocol}//${location.hostname}:3210`;
  }
  return "http://localhost:3210";
}

export function validateCredentials(
  username: string,
  password: string,
): string | null {
  if (!USERNAME_PATTERN.test(username.trim())) {
    return "Benutzername: 3–20 Zeichen, nur Buchstaben, Zahlen und _.";
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Passwort braucht mindestens ${MIN_PASSWORD_LENGTH} Zeichen.`;
  }
  return null;
}

async function authRequest(
  path: string,
  username: string,
  password: string,
  fetchFn: FetchFn,
  baseUrl: string,
): Promise<AuthResult> {
  const validationError = validateCredentials(username, password);
  if (validationError) return { ok: false, message: validationError };

  try {
    const response = await fetchFn(`${baseUrl}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: username.trim(), password }),
    });
    const payload = (await response.json().catch(() => ({}))) as {
      error?: string;
      token?: string;
      username?: string;
      userKey?: string;
      createdAt?: number;
    };
    if (!response.ok || !payload.token || !payload.userKey) {
      return {
        ok: false,
        message: payload.error ?? "Anmeldung fehlgeschlagen.",
      };
    }
    return {
      ok: true,
      session: {
        token: payload.token,
        username: payload.username ?? username.trim(),
        userKey: payload.userKey,
        createdAt: payload.createdAt,
      },
    };
  } catch {
    return {
      ok: false,
      message:
        "Server nicht erreichbar – läuft der Spiel-Server auf Port 3210? (npm run server)",
    };
  }
}

export function registerAccount(
  username: string,
  password: string,
  fetchFn: FetchFn = fetch,
  baseUrl: string = apiOrigin(),
): Promise<AuthResult> {
  return authRequest("/api/auth/register", username, password, fetchFn, baseUrl);
}

export function loginAccount(
  username: string,
  password: string,
  fetchFn: FetchFn = fetch,
  baseUrl: string = apiOrigin(),
): Promise<AuthResult> {
  return authRequest("/api/auth/login", username, password, fetchFn, baseUrl);
}

export function getStoredSession(
  storage: StorageLike = localStorage,
): StoredSession | null {
  try {
    const raw = storage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    return parsed?.token && parsed?.userKey ? parsed : null;
  } catch {
    return null;
  }
}

export function saveSession(
  session: StoredSession,
  storage: StorageLike = localStorage,
): void {
  storage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession(storage: StorageLike = localStorage): void {
  storage.removeItem(SESSION_KEY);
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  zone: number;
  travels: number;
  title: string;
  favoriteHeroId: string;
}

/** Bestenliste (höchste erreichte Zone) vom Server laden. */
export async function fetchLeaderboard(
  session: StoredSession,
  fetchFn: FetchFn = fetch,
  baseUrl: string = apiOrigin(),
): Promise<LeaderboardEntry[] | null> {
  try {
    const response = await fetchFn(`${baseUrl}/api/leaderboard`, {
      headers: { Authorization: `Bearer ${session.token}` },
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { entries?: LeaderboardEntry[] };
    return Array.isArray(payload.entries) ? payload.entries : null;
  } catch {
    return null;
  }
}

/** Kontoinfos (inkl. Registrierungsdatum) vom Server laden. */
export async function fetchMe(
  session: StoredSession,
  fetchFn: FetchFn = fetch,
  baseUrl: string = apiOrigin(),
): Promise<{ username: string; userKey: string; createdAt?: number } | null> {
  try {
    const response = await fetchFn(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${session.token}` },
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      username?: string;
      userKey?: string;
      createdAt?: number;
    };
    return payload.username && payload.userKey
      ? { username: payload.username, userKey: payload.userKey, createdAt: payload.createdAt }
      : null;
  } catch {
    return null;
  }
}

/** Spielstand vom Server laden (Roher Save-JSON-Text oder null). */
export async function fetchServerSave(
  session: StoredSession,
  fetchFn: FetchFn = fetch,
  baseUrl: string = apiOrigin(),
): Promise<string | null> {
  const response = await fetchFn(`${baseUrl}/api/save`, {
    headers: { Authorization: `Bearer ${session.token}` },
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Server-Save laden fehlgeschlagen (${response.status})`);
  }
  return response.text();
}

/** Spielstand zum Server hochladen. */
export async function pushServerSave(
  session: StoredSession,
  rawSave: string,
  fetchFn: FetchFn = fetch,
  baseUrl: string = apiOrigin(),
  keepalive = false,
): Promise<boolean> {
  try {
    const response = await fetchFn(`${baseUrl}/api/save`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.token}`,
      },
      body: rawSave,
      keepalive,
    });
    return response.ok;
  } catch {
    return false;
  }
}
