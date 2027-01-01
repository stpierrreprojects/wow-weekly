import { buildPushPayload, type PushSubscription, type VapidKeys } from "@block65/webcrypto-web-push";

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(): Promise<T | null>;
  all<T = unknown>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export interface PushEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
  PUSH_DB?: D1Database;
}

export interface CurrentIssue {
  number: number;
  title: string;
  teaser: string;
}

export interface StoredSubscription {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface StoredVapid {
  publicKey: string;
  privateJwk: JsonWebKey;
}

const ENDPOINT_MAX = 2048;
const BODY_MAX = 8192;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 30;
const VAPID_SUBJECT = "https://wow-weekly.audioworm31.workers.dev";

export function decideNotification(
  lastNotified: number | null,
  currentIssue: number,
): "record" | "send" | "noop" {
  if (lastNotified === null) return "record";
  if (currentIssue > lastNotified) return "send";
  return "noop";
}

function b64url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeB64url(value: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+={0,2}$/.test(value) && !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return null;
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  try {
    const bin = atob(normalized + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

export function validateSubscription(input: unknown): StoredSubscription | { error: string } {
  if (!input || typeof input !== "object") return { error: "Subscription must be an object." };
  const obj = input as Record<string, unknown>;
  if (typeof obj.endpoint !== "string") return { error: "Missing endpoint." };
  const endpoint = obj.endpoint.trim();
  if (endpoint.length < 12 || endpoint.length > ENDPOINT_MAX) return { error: "Endpoint length is invalid." };
  let url: URL;
  try {
    url = new URL(endpoint);
  } catch {
    return { error: "Endpoint is not a valid URL." };
  }
  if (url.protocol !== "https:") return { error: "Endpoint must use https." };
  if (url.username || url.password) return { error: "Endpoint must not include credentials." };
  const keys = obj.keys;
  if (!keys || typeof keys !== "object") return { error: "Missing subscription keys." };
  const k = keys as Record<string, unknown>;
  if (typeof k.p256dh !== "string" || typeof k.auth !== "string") return { error: "Missing subscription keys." };
  const p256dh = decodeB64url(k.p256dh);
  const auth = decodeB64url(k.auth);
  if (!p256dh || p256dh.length !== 65 || p256dh[0] !== 0x04) return { error: "Invalid p256dh key." };
  if (!auth || auth.length !== 16) return { error: "Invalid auth secret." };
  return { endpoint, p256dh: k.p256dh, auth: k.auth };
}

export function validateUnsubscribe(input: unknown): string | { error: string } {
  if (!input || typeof input !== "object") return { error: "Body must be an object." };
  const endpoint = (input as Record<string, unknown>).endpoint;
  if (typeof endpoint !== "string") return { error: "Missing endpoint." };
  const trimmed = endpoint.trim();
  if (trimmed.length < 12 || trimmed.length > ENDPOINT_MAX) return { error: "Endpoint length is invalid." };
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:") return { error: "Endpoint must use https." };
  } catch {
    return { error: "Endpoint is not a valid URL." };
  }
  return trimmed;
}

async function ensureSchema(db: D1Database): Promise<void> {
  await db.prepare(`CREATE TABLE IF NOT EXISTS vapid_keys (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    public_key TEXT NOT NULL,
    private_jwk TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS push_subscriptions (
    endpoint TEXT PRIMARY KEY,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS push_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    last_notified_issue INTEGER NOT NULL
  )`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS push_rate_limits (
    ip TEXT PRIMARY KEY,
    window_start INTEGER NOT NULL,
    count INTEGER NOT NULL
  )`).run();
}

function clientIp(request: Request): string {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "local"
  );
}

async function checkRateLimit(db: D1Database, ip: string): Promise<boolean> {
  const now = Date.now();
  const row = await db
    .prepare("SELECT window_start, count FROM push_rate_limits WHERE ip = ?")
    .bind(ip)
    .first<{ window_start: number; count: number }>();
  if (!row || now - row.window_start > RATE_WINDOW_MS) {
    await db
      .prepare("INSERT OR REPLACE INTO push_rate_limits (ip, window_start, count) VALUES (?, ?, 1)")
      .bind(ip, now)
      .run();
    return true;
  }
  if (row.count >= RATE_MAX) return false;
  await db.prepare("UPDATE push_rate_limits SET count = count + 1 WHERE ip = ?").bind(ip).run();
  return true;
}

export async function getOrCreateVapid(db: D1Database): Promise<StoredVapid> {
  const existing = await db
    .prepare("SELECT public_key, private_jwk FROM vapid_keys WHERE id = 1")
    .first<{ public_key: string; private_jwk: string }>();
  if (existing) {
    return { publicKey: existing.public_key, privateJwk: JSON.parse(existing.private_jwk) as JsonWebKey };
  }

  const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
    "sign",
    "verify",
  ])) as CryptoKeyPair;
  const privateJwk = (await crypto.subtle.exportKey("jwk", pair.privateKey)) as JsonWebKey;
  const raw = new Uint8Array(await crypto.subtle.exportKey("raw", pair.publicKey));
  const publicKey = b64url(raw);
  await db
    .prepare(
      "INSERT OR IGNORE INTO vapid_keys (id, public_key, private_jwk, created_at) VALUES (1, ?, ?, ?)",
    )
    .bind(publicKey, JSON.stringify(privateJwk), new Date().toISOString())
    .run();
  const stored = await db
    .prepare("SELECT public_key, private_jwk FROM vapid_keys WHERE id = 1")
    .first<{ public_key: string; private_jwk: string }>();
  if (!stored) throw new Error("VAPID keys were not stored.");
  return { publicKey: stored.public_key, privateJwk: JSON.parse(stored.private_jwk) as JsonWebKey };
}

function vapidForLibrary(stored: StoredVapid): VapidKeys {
  const d = stored.privateJwk.d;
  if (!d) throw new Error("Stored VAPID private key is missing d.");
  return { subject: VAPID_SUBJECT, publicKey: stored.publicKey, privateKey: d };
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

async function readJson(request: Request): Promise<unknown | { error: string }> {
  const length = Number(request.headers.get("content-length") || "0");
  if (length > BODY_MAX) return { error: "Body is too large." };
  const text = await request.text();
  if (text.length > BODY_MAX) return { error: "Body is too large." };
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return { error: "Body must be JSON." };
  }
}

export async function handlePushRequest(request: Request, env: PushEnv): Promise<Response> {
  const url = new URL(request.url);
  if (!env.PUSH_DB) return json({ error: "Push storage is not available." }, 503);
  const db = env.PUSH_DB;

  if (url.pathname === "/api/push/key" && request.method === "GET") {
    await ensureSchema(db);
    const vapid = await getOrCreateVapid(db);
    return json({ publicKey: vapid.publicKey });
  }

  if (url.pathname === "/api/push/subscribe" && request.method === "POST") {
    await ensureSchema(db);
    if (!(await checkRateLimit(db, clientIp(request)))) return json({ error: "Too many requests." }, 429);
    const body = await readJson(request);
    if (body && typeof body === "object" && "error" in body && Object.keys(body as object).length === 1) {
      return json(body, 400);
    }
    const parsed = validateSubscription(body);
    if ("error" in parsed) return json(parsed, 400);
    await db
      .prepare(
        "INSERT OR REPLACE INTO push_subscriptions (endpoint, p256dh, auth, created_at) VALUES (?, ?, ?, ?)",
      )
      .bind(parsed.endpoint, parsed.p256dh, parsed.auth, new Date().toISOString())
      .run();
    return json({ ok: true });
  }

  if (url.pathname === "/api/push/unsubscribe" && request.method === "POST") {
    await ensureSchema(db);
    if (!(await checkRateLimit(db, clientIp(request)))) return json({ error: "Too many requests." }, 429);
    const body = await readJson(request);
    if (body && typeof body === "object" && "error" in body && Object.keys(body as object).length === 1) {
      return json(body, 400);
    }
    const endpoint = validateUnsubscribe(body);
    if (typeof endpoint !== "string") return json(endpoint, 400);
    await db.prepare("DELETE FROM push_subscriptions WHERE endpoint = ?").bind(endpoint).run();
    return json({ ok: true });
  }

  if (url.pathname.startsWith("/api/push/")) return json({ error: "Not found." }, 404);
  return json({ error: "Not found." }, 404);
}

export type PushSender = (
  subscription: StoredSubscription,
  payload: string,
  vapid: StoredVapid,
) => Promise<number>;

export async function sendWebPush(
  subscription: StoredSubscription,
  payload: string,
  vapid: StoredVapid,
): Promise<number> {
  const sub: PushSubscription = {
    endpoint: subscription.endpoint,
    expirationTime: null,
    keys: { p256dh: subscription.p256dh, auth: subscription.auth },
  };
  const built = await buildPushPayload(
    { data: payload, options: { ttl: 60 * 60 * 24, urgency: "normal", topic: "wow-issue" } },
    sub,
    vapidForLibrary(vapid),
  );
  const response = await fetch(subscription.endpoint, {
    method: "POST",
    headers: built.headers,
    body: built.body,
  });
  return response.status;
}

export async function runIssueNotifications(
  db: D1Database,
  issue: CurrentIssue,
  send: PushSender = sendWebPush,
): Promise<{ action: "record" | "send" | "noop"; sent: number; removed: number }> {
  await ensureSchema(db);
  const state = await db
    .prepare("SELECT last_notified_issue FROM push_state WHERE id = 1")
    .first<{ last_notified_issue: number }>();
  const last = state ? state.last_notified_issue : null;
  const action = decideNotification(last, issue.number);

  if (action === "record") {
    await db
      .prepare("INSERT OR IGNORE INTO push_state (id, last_notified_issue) VALUES (1, ?)")
      .bind(issue.number)
      .run();
    return { action, sent: 0, removed: 0 };
  }
  if (action === "noop") return { action, sent: 0, removed: 0 };

  const claimed = await db
    .prepare("UPDATE push_state SET last_notified_issue = ? WHERE id = 1 AND last_notified_issue < ?")
    .bind(issue.number, issue.number)
    .run();
  if ((claimed.meta?.changes ?? 0) === 0) return { action: "noop", sent: 0, removed: 0 };

  const vapid = await getOrCreateVapid(db);
  const rows = await db
    .prepare("SELECT endpoint, p256dh, auth FROM push_subscriptions")
    .all<StoredSubscription>();
  const payload = JSON.stringify({
    title: `📰 W.O.W. Weekly Issue #${issue.number} is hot off the presses!`,
    body: issue.teaser,
    url: "/",
  });

  let sent = 0;
  let removed = 0;
  for (const row of rows.results) {
    try {
      const status = await send(row, payload, vapid);
      console.log(`push attempt issue #${issue.number} status=${status}`);
      if (status === 404 || status === 410) {
        await db.prepare("DELETE FROM push_subscriptions WHERE endpoint = ?").bind(row.endpoint).run();
        removed++;
      } else if (status >= 200 && status < 300) {
        sent++;
      }
    } catch (err) {
      console.log(`push attempt failed: ${err instanceof Error ? err.message : "error"}`);
    }
  }
  return { action: "send", sent, removed };
}
