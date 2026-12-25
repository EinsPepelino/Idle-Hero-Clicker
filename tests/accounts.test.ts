import { describe, expect, it, vi } from "vitest";

import {
  fetchLeaderboard,
  fetchServerSave,
  getStoredSession,
  loginAccount,
  pushServerSave,
  registerAccount,
  saveSession,
  validateCredentials,
  type StoredSession,
} from "../src/systems/accounts";
import { createInitialState } from "../src/systems/combat";
import { loadGame, namespacedStorage, saveGame, type StorageLike } from "../src/systems/save";

function createStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
}

const BASE = "http://test:3210";
const SESSION: StoredSession = { token: "tok123", username: "Nick_1", userKey: "nick_1" };

describe("Konto-System (Server-API)", () => {
  it("validiert Eingaben ohne Server-Anfrage", async () => {
    const fetchFn = vi.fn();
    expect(validateCredentials("ab", "geheim1")).toContain("Benutzername");
    expect(validateCredentials("GuterName", "kurz")).toContain("mindestens 6");

    const result = await registerAccount("ab", "geheim1", fetchFn as never, BASE);
    expect(result.ok).toBe(false);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("registriert über den Server und speichert die Session", async () => {
    const fetchFn = vi.fn(async () => ({
      ok: true,
      status: 201,
      json: async () => ({ token: "tok123", username: "Nick_1", userKey: "nick_1" }),
    }));
    const storage = createStorage();

    const result = await registerAccount("Nick_1", "geheim1", fetchFn as never, BASE);
    expect(result).toEqual({ ok: true, session: SESSION });
    expect(fetchFn).toHaveBeenCalledWith(`${BASE}/api/auth/register`, expect.anything());

    if (result.ok) saveSession(result.session, storage);
    expect(getStoredSession(storage)).toEqual(SESSION);
  });

  it("meldet Server-Fehler (z. B. falsches Passwort) verständlich", async () => {
    const fetchFn = vi.fn(async () => ({
      ok: false,
      status: 401,
      json: async () => ({ error: "Benutzername oder Passwort falsch." }),
    }));

    const result = await loginAccount("Nick_1", "falsch1", fetchFn as never, BASE);
    expect(result).toEqual({ ok: false, message: "Benutzername oder Passwort falsch." });
  });

  it("meldet unerreichbaren Server", async () => {
    const fetchFn = vi.fn(async () => {
      throw new Error("network");
    });

    const result = await loginAccount("Nick_1", "geheim1", fetchFn as never, BASE);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.message).toContain("Port 3210");
  });

  it("lädt und speichert Spielstände über den Server (mit Token)", async () => {
    const calls: { url: string; init?: RequestInit }[] = [];
    const fetchFn = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, init });
      if (init?.method === "PUT") {
        return { ok: true, status: 200, json: async () => ({ ok: true }) };
      }
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ version: 1, savedAt: 42, state: {} }),
      };
    });

    const raw = await fetchServerSave(SESSION, fetchFn as never, BASE);
    expect(raw).toContain('"savedAt":42');

    expect(await pushServerSave(SESSION, "{}", fetchFn as never, BASE)).toBe(true);

    const put = calls.find((c) => c.init?.method === "PUT");
    expect(put?.url).toBe(`${BASE}/api/save`);
    expect((put?.init?.headers as Record<string, string>).Authorization).toBe(
      "Bearer tok123",
    );
  });

  it("lädt die Bestenliste vom Server", async () => {
    const fetchFn = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        entries: [
          {
            rank: 1,
            username: "Nick_1",
            zone: 321,
            travels: 2,
            title: "Veteran",
            favoriteHeroId: "starmage",
          },
        ],
      }),
    }));

    const entries = await fetchLeaderboard(SESSION, fetchFn as never, BASE);
    expect(entries).toEqual([
      {
        rank: 1,
        username: "Nick_1",
        zone: 321,
        travels: 2,
        title: "Veteran",
        favoriteHeroId: "starmage",
      },
    ]);
    expect(fetchFn).toHaveBeenCalledWith(`${BASE}/api/leaderboard`, expect.anything());
  });

  it("Server-Save: 404 heißt kein Stand, andere Fehler werden geworfen", async () => {
    const fetch404 = vi.fn(async () => ({ ok: false, status: 404, text: async () => "" }));
    expect(await fetchServerSave(SESSION, fetch404 as never, BASE)).toBeNull();

    const fetch500 = vi.fn(async () => ({ ok: false, status: 500, text: async () => "" }));
    await expect(fetchServerSave(SESSION, fetch500 as never, BASE)).rejects.toThrow(
      "fehlgeschlagen",
    );
  });

  it("Spielstände sind pro Konto getrennt (lokaler Cache)", () => {
    const storage = createStorage();
    const stateA = createInitialState();
    stateA.gold = 111;
    const stateB = createInitialState();
    stateB.gold = 222;

    saveGame(stateA, namespacedStorage("alice", storage));
    saveGame(stateB, namespacedStorage("bob", storage));

    expect(loadGame(namespacedStorage("alice", storage))?.gold).toBe(111);
    expect(loadGame(namespacedStorage("bob", storage))?.gold).toBe(222);
  });
});
