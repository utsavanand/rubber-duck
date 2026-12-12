import { validateEmail } from "./email.ts";
import { reportStageFailure, type FailureReporter, type FailureStage } from "./diagnostics.ts";

export type SubscriptionSource = "app" | "site";
export type SubscriptionConfig = { allowedOrigin: string; timeoutMs?: number };
export type SubscriptionDependencies = {
  rateLimit(request: Request, normalizedEmail: string): Promise<{ allowed: boolean; retryAfterSeconds?: number }>;
  verifyBot(): Promise<{ isHuman: boolean; isBot: boolean; bypassed: boolean; isVerifiedBot?: boolean }>;
  subscribe(details: { email: string; source: SubscriptionSource; appVersion?: string }): Promise<void>;
  unsubscribe(email: string): Promise<void>;
  reportFailure?: FailureReporter;
};

const MAX_BODY_BYTES = 4096;
const UNAVAILABLE = "This request is unavailable. Try again later.";
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const APP_VERSION = /^\d{1,4}\.\d{1,4}\.\d{1,6}$/;
function json(status: number, body: object, extraHeaders: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extraHeaders } });
}
function failure(status: number, error: string, extraHeaders?: Record<string, string>): Response {
  return json(status, { ok: false, error }, extraHeaders);
}
function unavailable(): Response { return failure(503, UNAVAILABLE, { "Retry-After": "60" }); }

function configuredOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    const localHTTP = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((!localHTTP && url.protocol !== "https:") || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    return url.origin;
  } catch { return null; }
}

class BodyError extends Error {
  status: number;
  constructor(status: number) { super("Invalid request body"); this.status = status; }
}

async function beforeDeadline<T>(action: () => Promise<T>, deadline: number, signal: AbortSignal): Promise<T> {
  if (signal.aborted || Date.now() >= deadline) throw new Error("Request deadline exceeded");
  let timer: ReturnType<typeof setTimeout> | undefined;
  let onAbort: () => void = () => {};
  try {
    const stopped = new Promise<never>((_, reject) => {
      onAbort = () => reject(new Error("Request stopped"));
      timer = setTimeout(onAbort, Math.max(1, deadline - Date.now()));
      signal.addEventListener("abort", onAbort, { once: true });
    });
    return await Promise.race([action(), stopped]);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", onAbort);
  }
}

async function readBody(request: Request, deadline: number, signal: AbortSignal): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length !== null) {
    if (!/^\d+$/.test(length)) throw new BodyError(400);
    if (Number(length) > MAX_BODY_BYTES) throw new BodyError(413);
  }
  if (!request.body) throw new BodyError(400);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await beforeDeadline(() => reader.read(), deadline, signal);
      if (done) break;
      total += value.byteLength;
      if (total > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => {});
        throw new BodyError(413);
      }
      chunks.push(value);
    }
  } catch (error) {
    void reader.cancel().catch(() => {});
    throw error;
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  try { return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)); }
  catch { throw new BodyError(400); }
}

// Import this Node-only core from the API route. Infrastructure adapters own
// trusted IP extraction, persistent limits, provider calls and timeouts.
//
// Two callers share the route. The DuckTeams app posts from its local server
// and sends no Origin header; the site's signup field is a same-origin browser
// request and must also pass BotID. A cross-site browser always sends its own
// Origin on a POST, so it matches neither. The app path has only rate limits,
// which is why every accepted request gets the same body: the response never
// says whether an address was already subscribed.
export function createSubscriptionHandler(config: SubscriptionConfig, dependencies: SubscriptionDependencies): (request: Request) => Promise<Response> {
  return async request => {
    const duration = Number.isFinite(config.timeoutMs) ? Math.max(1, Math.min(24000, config.timeoutMs!)) : 24000;
    const deadline = Date.now() + duration;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), duration);
    const signal = AbortSignal.any([request.signal, controller.signal]);
    const run = <T>(action: () => Promise<T>) => beforeDeadline(action, deadline, signal);
    try {
      if (request.method !== "POST") return failure(405, "Use POST for this request.", { Allow: "POST" });
      const origin = configuredOrigin(config?.allowedOrigin);
      if (!origin || !dependencies || ["verifyBot", "rateLimit", "subscribe", "unsubscribe"].some(key => typeof dependencies[key as keyof SubscriptionDependencies] !== "function")) return unavailable();
      const requestOrigin = request.headers.get("origin"), fetchSite = request.headers.get("sec-fetch-site");
      const source: SubscriptionSource = requestOrigin === null && fetchSite === null ? "app" : "site";
      if (source === "site" && (requestOrigin !== origin || new URL(request.url).origin !== origin || fetchSite !== "same-origin")) return failure(403, "This request is not allowed.");
      if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json" || ![null, "identity"].includes(request.headers.get("content-encoding"))) return failure(415, "Send this request as JSON.");

      let body: unknown;
      try { body = await readBody(request, Math.min(deadline, Date.now() + 2000), signal); }
      catch (error) { return failure(error instanceof BodyError ? error.status : 400, error instanceof BodyError && error.status === 413 ? "This request is too large." : "This request is invalid."); }
      if (!body || typeof body !== "object" || Array.isArray(body)) return failure(400, "This request is invalid.");
      const fields = body as Record<string, unknown>;
      // The app names its version; the page has none to give.
      const expected = source === "app" ? ["app_version", "email", "request_id", "subscribe"] : ["email", "request_id", "subscribe"];
      if (Object.keys(fields).sort().join() !== expected.join() || typeof fields.subscribe !== "boolean" ||
          typeof fields.request_id !== "string" || !UUID_V4.test(fields.request_id) ||
          (source === "app" && (typeof fields.app_version !== "string" || !APP_VERSION.test(fields.app_version)))) return failure(400, "This request is invalid.");
      const email = validateEmail(fields.email);
      if (!email.valid) return failure(400, "Enter a valid email address.");

      let stage: FailureStage = "bot";
      try {
        if (source === "site") {
          // Never reserve quota or contact Firestore for an unverified browser.
          const verification = await run(() => dependencies.verifyBot());
          if (verification?.isHuman !== true || verification.isBot !== false || verification.bypassed !== false || verification.isVerifiedBot === true) return json(200, { ok: true });
        }
        stage = "rate_limit";
        const limit = await run(() => dependencies.rateLimit(request, email.email));
        if (limit?.allowed !== true) {
          const wait = limit?.allowed === false && Number.isSafeInteger(limit.retryAfterSeconds) && limit.retryAfterSeconds! > 0 ? limit.retryAfterSeconds! : 3600;
          return failure(429, "Too many requests. Try again later.", { "Retry-After": String(wait) });
        }
        stage = "record";
        await run(() => fields.subscribe ? dependencies.subscribe({ email: email.email, source, ...(source === "app" ? { appVersion: fields.app_version as string } : {}) }) : dependencies.unsubscribe(email.email));
        return json(200, { ok: true });
      } catch (error) {
        // The public response never includes a submitted address or a provider
        // exception. A 503 tells the app to retry later with the same request.
        reportStageFailure(stage, error, dependencies.reportFailure);
        return unavailable();
      }
    } finally { controller.abort(); clearTimeout(timer); }
  };
}
