
import { describe, expect, it } from "vitest";
import { buildPushPayload } from "@block65/webcrypto-web-push";
import {
  decideNotification,
  getOrCreateVapid,
  runIssueNotifications,
  validateSubscription,
  validateUnsubscribe,
  type D1Database,
  type StoredSubscription,
} from "./push";

function b64url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromB64url(value: string): Uint8Array {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const bin = atob(normalized + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function asBuffer(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(bytes.length);
  out.set(bytes);
  return out;
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

async function hmac(keyBytes: Uint8Array, data: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", asBuffer(keyBytes), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, asBuffer(data)));
}

async function hkdfExpand(prk: Uint8Array, info: Uint8Array, len: number): Promise<Uint8Array> {
  const block = await hmac(prk, concat(info, new Uint8Array([1])));
  return block.slice(0, len);
}

async function decryptAes128Gcm(
  body: Uint8Array,
  uaPrivate: CryptoKey,
  uaPublic: Uint8Array,
  authSecret: Uint8Array,
): Promise<string> {
  const salt = body.slice(0, 16);
  const idlen = body[20];
  const asPublic = body.slice(21, 21 + idlen);
  const ciphertext = body.slice(21 + idlen);
  const asKey = await crypto.subtle.importKey("raw", asPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(
    await crypto.subtle.deriveBits({ name: "ECDH", public: asKey }, uaPrivate, 256),
  );
  const enc = new TextEncoder();
  const prkKey = await hmac(authSecret, shared);
  const keyInfo = concat(enc.encode("WebPush: info\0"), uaPublic, asPublic);
  const ikm = await hkdfExpand(prkKey, keyInfo, 32);
  const prk = await hmac(salt, ikm);
  const cek = await hkdfExpand(prk, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdfExpand(prk, enc.encode("Content-Encoding: nonce\0"), 12);
  const aes = await crypto.subtle.importKey("raw", asBuffer(cek), "AES-GCM", false, ["decrypt"]);
  const plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: asBuffer(nonce) }, aes, asBuffer(ciphertext)));
  let end = plain.length;
  while (end > 0 && plain[end - 1] === 0) end--;
  if (plain[end - 1] !== 2) throw new Error("bad padding delimiter");
  return new TextDecoder().decode(plain.slice(0, end - 1));
}

interface Row {
  [key: string]: unknown;
}

function createMockD1(): D1Database & { dump: () => Record<string, unknown> } {
  const vapid: Row[] = [];
  const subs = new Map<string, StoredSubscription>();
  let last: number | null = null;
  const rates = new Map<string, { window_start: number; count: number }>();

  const make = (sql: string, params: unknown[] = []) => ({
    bind(...args: unknown[]) {
      return make(sql, args);
    },
    async run() {
      if (sql.startsWith("CREATE TABLE")) return { success: true, meta: { changes: 0 } };
      if (sql.startsWith("INSERT OR IGNORE INTO vapid_keys")) {
        if (vapid.length === 0) vapid.push({ public_key: params[0], private_jwk: params[1] });
        return { success: true, meta: { changes: 1 } };
      }
      if (sql.startsWith("INSERT OR REPLACE INTO push_subscriptions")) {
        subs.set(String(params[0]), {
          endpoint: String(params[0]),
          p256dh: String(params[1]),
          auth: String(params[2]),
        });
        return { success: true, meta: { changes: 1 } };
      }
      if (sql.startsWith("DELETE FROM push_subscriptions")) {
        const had = subs.delete(String(params[0]));
        return { success: true, meta: { changes: had ? 1 : 0 } };
      }
      if (sql.startsWith("INSERT OR IGNORE INTO push_state")) {
        if (last === null) last = Number(params[0]);
        return { success: true, meta: { changes: 1 } };
      }
      if (sql.startsWith("UPDATE push_state SET last_notified_issue")) {
        if (last !== null && last < Number(params[1])) {
          last = Number(params[0]);
          return { success: true, meta: { changes: 1 } };
        }
        return { success: true, meta: { changes: 0 } };
      }
      if (sql.includes("push_rate_limits")) return { success: true, meta: { changes: 1 } };
      return { success: true, meta: { changes: 0 } };
    },
    async first<T>() {
      if (sql.includes("FROM vapid_keys")) return (vapid[0] ?? null) as T;
      if (sql.includes("FROM push_state")) {
        return (last === null ? null : { last_notified_issue: last }) as T;
      }
      if (sql.includes("FROM push_rate_limits")) return (rates.get(String(params[0])) ?? null) as T;
      return null as T;
    },
    async all<T>() {
      if (sql.includes("FROM push_subscriptions")) {
        return { results: [...subs.values()] as unknown as T[] };
      }
      return { results: [] as T[] };
    },
  });

  return {
    prepare(sql: string) {
      return make(sql);
    },
    dump() {
      return { last, subs: [...subs.keys()], vapid: vapid.length };
    },
  };
}

async function sampleKeys() {
  const pair = (await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, [
    "deriveBits",
  ])) as CryptoKeyPair;
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const auth = crypto.getRandomValues(new Uint8Array(16));
  return { pair, pub, auth, p256dh: b64url(pub), authB64: b64url(auth) };
}

describe("issue notification decision", () => {
  it("records the current issue on the first run without sending", () => {
    expect(decideNotification(null, 2)).toBe("record");
  });

  it("sends once when the bundled issue is higher, and does not re-send", () => {
    expect(decideNotification(2, 3)).toBe("send");
    expect(decideNotification(3, 3)).toBe("noop");
    expect(decideNotification(3, 2)).toBe("noop");
  });

  it("does not notify subscribers on the first scheduled run", async () => {
    const db = createMockD1();
    const keys = await sampleKeys();
    await db
      .prepare("INSERT OR REPLACE INTO push_subscriptions (endpoint, p256dh, auth, created_at) VALUES (?, ?, ?, ?)")
      .bind("https://push.example/sub", keys.p256dh, keys.authB64, "now")
      .run();
    let sends = 0;
    const first = await runIssueNotifications(
      db,
      { number: 2, title: "Issue 2", teaser: "hello" },
      async () => {
        sends++;
        return 201;
      },
    );
    expect(first.action).toBe("record");
    expect(sends).toBe(0);
    expect(db.dump().last).toBe(2);

    const second = await runIssueNotifications(
      db,
      { number: 3, title: "Issue 3", teaser: "next" },
      async () => {
        sends++;
        return 201;
      },
    );
    expect(second.action).toBe("send");
    expect(sends).toBe(1);

    const third = await runIssueNotifications(
      db,
      { number: 3, title: "Issue 3", teaser: "next" },
      async () => {
        sends++;
        return 201;
      },
    );
    expect(third.action).toBe("noop");
    expect(sends).toBe(1);
  });

  it("deletes subscriptions that return 404 or 410", async () => {
    const db = createMockD1();
    await db.prepare("INSERT OR IGNORE INTO push_state (id, last_notified_issue) VALUES (1, ?)").bind(2).run();
    const keys = await sampleKeys();
    await db
      .prepare("INSERT OR REPLACE INTO push_subscriptions (endpoint, p256dh, auth, created_at) VALUES (?, ?, ?, ?)")
      .bind("https://push.example/gone", keys.p256dh, keys.authB64, "now")
      .run();
    const result = await runIssueNotifications(
      db,
      { number: 3, title: "Issue 3", teaser: "next" },
      async () => 410,
    );
    expect(result.removed).toBe(1);
    expect(db.dump().subs).toEqual([]);
  });
});

describe("subscription validation", () => {
  it("accepts a well-formed https subscription", async () => {
    const keys = await sampleKeys();
    const parsed = validateSubscription({
      endpoint: "https://fcm.googleapis.com/fcm/send/abc",
      keys: { p256dh: keys.p256dh, auth: keys.authB64 },
    });
    expect(parsed).toMatchObject({ endpoint: "https://fcm.googleapis.com/fcm/send/abc" });
  });

  it("rejects http, overlong, and malformed subscriptions", async () => {
    const keys = await sampleKeys();
    expect(validateSubscription({ endpoint: "http://example.com/x", keys: { p256dh: keys.p256dh, auth: keys.authB64 } })).toHaveProperty("error");
    expect(validateSubscription({ endpoint: "https://example.com/" + "a".repeat(2100), keys: { p256dh: keys.p256dh, auth: keys.authB64 } })).toHaveProperty("error");
    expect(validateSubscription({ endpoint: "https://example.com/x", keys: { p256dh: "abc", auth: keys.authB64 } })).toHaveProperty("error");
    expect(validateSubscription(null)).toHaveProperty("error");
    expect(validateUnsubscribe({ endpoint: "https://example.com/x" })).toBe("https://example.com/x");
    expect(validateUnsubscribe({ endpoint: "ftp://example.com/x" })).toHaveProperty("error");
  });
});

describe("web push encryption and VAPID", () => {
  it("round-trips an aes128gcm payload and signs a verifiable VAPID JWT", async () => {
    const ua = await sampleKeys();
    const db = createMockD1();
    const vapid = await getOrCreateVapid(db);
    const again = await getOrCreateVapid(db);
    expect(again.publicKey).toBe(vapid.publicKey);

    const message = JSON.stringify({ title: "Issue #3", body: "Hot off the presses" });
    const built = await buildPushPayload(
      { data: message, options: { ttl: 60 } },
      {
        endpoint: "https://push.example/send/abc",
        expirationTime: null,
        keys: { p256dh: ua.p256dh, auth: ua.authB64 },
      },
      { subject: "https://wow-weekly.audioworm31.workers.dev", publicKey: vapid.publicKey, privateKey: vapid.privateJwk.d },
    );
    expect(built.headers["content-encoding"]).toBe("aes128gcm");
    const body = built.body instanceof Uint8Array ? built.body : new Uint8Array(built.body as ArrayBuffer);
    const plain = await decryptAes128Gcm(body, ua.pair.privateKey, ua.pub, ua.auth);
    expect(plain).toBe(message);

    const auth = built.headers.authorization;
    expect(auth.startsWith("vapid t=")).toBe(true);
    const token = auth.slice("vapid t=".length).split(",")[0];
    const [h, p, sig] = token.split(".");
    const header = JSON.parse(new TextDecoder().decode(fromB64url(h))) as { alg: string };
    const claims = JSON.parse(new TextDecoder().decode(fromB64url(p))) as { aud: string; sub: string };
    expect(header.alg).toBe("ES256");
    expect(claims.aud).toBe("https://push.example");
    const pubBytes = fromB64url(vapid.publicKey);
    const verifyKey = await crypto.subtle.importKey("raw", asBuffer(pubBytes), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    const ok = await crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      verifyKey,
      asBuffer(fromB64url(sig)),
      new TextEncoder().encode(h + "." + p),
    );
    expect(ok).toBe(true);
  });
});
