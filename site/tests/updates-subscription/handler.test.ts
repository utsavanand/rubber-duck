import assert from "node:assert/strict";
import { test } from "node:test";
import { createSubscriptionHandler, type SubscriptionDependencies } from "../../lib/updates-subscription/handler.ts";
import { StageError, type FailureEvent } from "../../lib/updates-subscription/diagnostics.ts";

const ORIGIN = "https://duckteams.utsava.dev";
const URL_ = `${ORIGIN}/api/updates-subscription`;
const EMAIL = "Ada+Code@gmail.com";
const ID = "3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b";
const PRIVATE_ERROR = `PRIVATE_API_KEY for ${EMAIL} https://private.invalid/?token=PRIVATE_TOKEN`;
const HUMAN = { isHuman: true, isBot: false, bypassed: false };
const APP_BODY = { email: " Ada+Code@GMAIL.COM ", subscribe: true, request_id: ID, app_version: "0.4.230" };
const SITE_BODY = { email: " Ada+Code@GMAIL.COM ", subscribe: true, request_id: ID };
type BotResult = Awaited<ReturnType<SubscriptionDependencies["verifyBot"]>>;

// The app's local server sends neither Origin nor Fetch Metadata.
function appRequest(body: unknown = APP_BODY, headers: Record<string, string> = {}): Request {
  return new Request(URL_, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
}
function siteRequest(body: unknown = SITE_BODY, headers: Record<string, string> = {}): Request {
  return appRequest(body, { origin: ORIGIN, "sec-fetch-site": "same-origin", ...headers });
}
function harness(overrides: Partial<SubscriptionDependencies> = {}) {
  const calls: string[] = [], saved: unknown[] = [];
  const dependencies: SubscriptionDependencies = {
    verifyBot: async () => { calls.push("bot"); return HUMAN; },
    rateLimit: async (_request, email) => { calls.push("rate"); assert.equal(email, EMAIL); return { allowed: true }; },
    subscribe: async details => { calls.push("subscribe"); saved.push(details); },
    unsubscribe: async email => { calls.push("unsubscribe"); saved.push(email); },
    reportFailure: () => {},
    ...overrides,
  };
  return { calls, saved, dependencies, handle: createSubscriptionHandler({ allowedOrigin: ORIGIN }, dependencies) };
}
async function privateResponse(response: Response, status: number) {
  assert.equal(response.status, status);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("access-control-allow-origin"), null);
  const text = await response.text();
  for (const secret of [EMAIL, "PRIVATE_TOKEN", "PRIVATE_API_KEY", "private.invalid"]) assert.ok(!text.includes(secret), text);
  return JSON.parse(text);
}
async function accepted(response: Response) {
  assert.deepEqual(await privateResponse(response, 200), { ok: true });
}

test("the app subscribes with its version after the rate limit, without a bot check", async () => {
  const { calls, saved, handle } = harness();
  await accepted(await handle(appRequest()));
  assert.deepEqual(calls, ["rate", "subscribe"]);
  assert.deepEqual(saved, [{ email: EMAIL, source: "app", appVersion: "0.4.230" }]);
});

test("the site subscribes only after BotID, then the rate limit, and records no app version", async () => {
  const { calls, saved, handle } = harness();
  await accepted(await handle(siteRequest()));
  assert.deepEqual(calls, ["bot", "rate", "subscribe"]);
  assert.deepEqual(saved, [{ email: EMAIL, source: "site" }]);
});

test("subscribe false removes the address and answers exactly as a subscribe does", async () => {
  for (const send of [appRequest, siteRequest]) {
    const { calls, saved, handle } = harness();
    const body = send === appRequest ? APP_BODY : SITE_BODY;
    await accepted(await handle(send({ ...body, subscribe: false })));
    assert.equal(calls.at(-1), "unsubscribe");
    assert.deepEqual(saved, [EMAIL]);
  }
});

test("a site visitor BotID does not verify gets the same 200 with no quota or record", async () => {
  for (const verdict of [
    null, undefined, {}, [], true,
    { isHuman: false, isBot: true, bypassed: false },
    { isHuman: true, isBot: true, bypassed: false },
    { isHuman: "true", isBot: false, bypassed: false },
    { isHuman: true, isBot: false },
    { ...HUMAN, bypassed: true }, { ...HUMAN, isVerifiedBot: true },
  ]) {
    const { calls, handle } = harness({ verifyBot: async () => { calls.push("bot"); return verdict as BotResult; } });
    await accepted(await handle(siteRequest()));
    assert.deepEqual(calls, ["bot"], JSON.stringify(verdict));
  }
});

test("a full quota is a 429 with Retry-After and nothing is recorded", async () => {
  for (const [result, wait] of [[{ allowed: false, retryAfterSeconds: 300 }, "300"], [{ allowed: false }, "3600"], [{ allowed: false, retryAfterSeconds: -1 }, "3600"], [null, "3600"], [{ allowed: "true" }, "3600"]] as const) {
    const { calls, handle } = harness({ rateLimit: async () => { calls.push("rate"); return result as { allowed: boolean }; } });
    const response = await handle(appRequest());
    assert.equal(response.headers.get("retry-after"), wait);
    await privateResponse(response, 429);
    assert.deepEqual(calls, ["rate"]);
  }
});

test("a browser request must come from the site's own origin; cross-site and partial headers are refused before any dependency", async () => {
  for (const headers of [{ origin: "https://attacker.invalid" }, { origin: "null" }, { "sec-fetch-site": "cross-site" }, { "sec-fetch-site": "same-site" }, { "sec-fetch-site": "none" }] as Record<string, string>[]) {
    const { handle, calls } = harness();
    await privateResponse(await handle(siteRequest(undefined, headers)), 403);
    assert.deepEqual(calls, []);
  }
  // One browser header without the other is not the app.
  for (const headers of [{ origin: ORIGIN }, { "sec-fetch-site": "same-origin" }, { "sec-fetch-site": "cross-site" }] as Record<string, string>[]) {
    const { handle, calls } = harness();
    await privateResponse(await handle(appRequest(APP_BODY, headers)), 403);
    assert.deepEqual(calls, []);
  }
  const { handle, calls } = harness();
  await privateResponse(await handle(new Request("https://other.invalid/api/updates-subscription", siteRequest())), 403);
  assert.deepEqual(calls, []);
});

test("each caller must send exactly its own keys", async () => {
  const { handle, calls } = harness();
  const { app_version: _version, ...withoutVersion } = APP_BODY;
  for (const body of [
    "{", "", "null", "[]", "42", {}, withoutVersion, { ...APP_BODY, install_id: "x" }, { ...APP_BODY, website: "" },
    { ...APP_BODY, subscribe: "true" }, { ...APP_BODY, subscribe: 1 }, { ...APP_BODY, request_id: "not-a-uuid" },
    { ...APP_BODY, request_id: ID.replace("-4e6f-", "-1e6f-") }, { ...APP_BODY, request_id: ID.toUpperCase() },
    { ...APP_BODY, app_version: "latest" }, { ...APP_BODY, app_version: 1 }, { ...APP_BODY, app_version: "0.4.230\n" },
    { ...APP_BODY, email: "invalid" }, { ...APP_BODY, email: "a@example.com" }, { ...APP_BODY, email: "a@mailinator.com" }, { ...APP_BODY, email: ["a@b.co"] },
  ]) await privateResponse(await handle(appRequest(body)), 400);
  for (const body of [APP_BODY, { ...SITE_BODY, source: "app" }, { email: EMAIL, subscribe: true }]) await privateResponse(await handle(siteRequest(body)), 400);
  assert.deepEqual(calls, []);
});

test("non-POST, wrong content type and encoded bodies are refused", async () => {
  const { handle, calls } = harness();
  const method = await handle(new Request(URL_));
  await privateResponse(method, 405);
  assert.equal(method.headers.get("allow"), "POST");
  for (const headers of [{ "content-type": "text/plain" }, { "content-encoding": "gzip" }] as Record<string, string>[]) await privateResponse(await handle(appRequest(undefined, headers)), 415);
  assert.deepEqual(calls, []);
});

test("body limits reject declared and actual excess even with a lying Content-Length", async () => {
  const { handle, calls } = harness();
  await privateResponse(await handle(appRequest(undefined, { "content-length": "4097" })), 413);
  await privateResponse(await handle(appRequest(undefined, { "content-length": "invalid" })), 400);
  for (const length of [undefined, "1"]) {
    let cancelled = false, sent = 0;
    const body = new ReadableStream<Uint8Array>({
      pull(controller) { controller.enqueue(new Uint8Array(++sent === 1 ? 4096 : 1)); },
      cancel() { cancelled = true; },
    });
    const headers = new Headers(appRequest().headers);
    if (length) headers.set("content-length", length);
    const req = new Request(URL_, { method: "POST", headers, body, duplex: "half" } as RequestInit & { duplex: "half" });
    await privateResponse(await handle(req), 413);
    assert.equal(cancelled, true);
  }
  assert.deepEqual(calls, []);
});

test("exactly 4096 bytes of valid JSON succeeds while malformed UTF-8 fails", async () => {
  const { handle } = harness();
  await accepted(await handle(appRequest(JSON.stringify(APP_BODY).padEnd(4096, " "))));
  await privateResponse(await handle(new Request(URL_, { method: "POST", headers: appRequest().headers, body: new Uint8Array([0xff]) })), 400);
});

test("a failing or stalled dependency is a retryable 503 and no later stage runs", { timeout: 2000 }, async () => {
  const stages = ["verifyBot", "rateLimit", "subscribe"] as const;
  const labels = ["bot", "rate", "subscribe"];
  for (const [index, stage] of stages.entries()) {
    const failing = harness();
    failing.dependencies[stage] = async () => { throw new Error(PRIVATE_ERROR); };
    const response = await failing.handle(siteRequest());
    assert.equal(response.headers.get("retry-after"), "60");
    await privateResponse(response, 503);
    assert.deepEqual(failing.calls, labels.slice(0, index));

    let finish!: (value: unknown) => void;
    const pending = new Promise(resolve => { finish = resolve; });
    const stalled = harness();
    Object.assign(stalled.dependencies, { [stage]: async () => { stalled.calls.push(labels[index]); return pending; } });
    await privateResponse(await createSubscriptionHandler({ allowedOrigin: ORIGIN, timeoutMs: 25 }, stalled.dependencies)(siteRequest()), 503);
    finish([HUMAN, { allowed: true }, undefined][index]);
    await new Promise(resolve => setTimeout(resolve, 5));
    assert.deepEqual(stalled.calls, labels.slice(0, index + 1), "a late result continued the pipeline");
  }
});

test("aborted requests and stalled bodies reach no dependency", async () => {
  const { calls, dependencies } = harness();
  const handle = createSubscriptionHandler({ allowedOrigin: ORIGIN, timeoutMs: 25 }, dependencies);
  let cancelled = false;
  const body = new ReadableStream({ cancel() { cancelled = true; } });
  const req = new Request(URL_, { method: "POST", headers: appRequest().headers, body, duplex: "half" } as RequestInit & { duplex: "half" });
  await privateResponse(await handle(req), 400);
  assert.equal(cancelled, true);
  const controller = new AbortController(); controller.abort();
  await privateResponse(await handle(new Request(appRequest(), { signal: controller.signal })), 400);
  assert.deepEqual(calls, []);
});

test("a missing origin setting or dependency is a 503 before the body is read", async () => {
  const { dependencies } = harness();
  await privateResponse(await createSubscriptionHandler({ allowedOrigin: "" }, dependencies)(appRequest()), 503);
  await privateResponse(await createSubscriptionHandler({ allowedOrigin: ORIGIN }, { ...dependencies, unsubscribe: undefined as never })(appRequest()), 503);
});

test("dependency failures report only fixed stages and sanitized status codes", async () => {
  for (const [dependency, stage] of [["verifyBot", "bot"], ["rateLimit", "rate_limit"], ["subscribe", "record"]] as const) {
    const events: FailureEvent[] = [];
    const { handle } = harness({
      [dependency]: async () => { throw Object.assign(new Error(PRIVATE_ERROR), { code: 7, response: { status: 403, data: { error: { details: [{ reason: "IAM_PERMISSION_DENIED", metadata: { token: PRIVATE_ERROR } }] } } } }); },
      reportFailure: event => events.push(event),
    });
    await privateResponse(await handle(siteRequest()), 503);
    assert.deepEqual(events, [{ stage, httpStatus: 403, grpcStatus: 7, reason: "IAM_PERMISSION_DENIED" }]);
    assert.doesNotMatch(JSON.stringify(events), /PRIVATE_|Ada|gmail\.com|https:/);
  }
  for (const stage of ["trusted_ip", "oidc"] as const) {
    const events: FailureEvent[] = [];
    const { handle } = harness({ rateLimit: async () => { throw new Error(PRIVATE_ERROR, { cause: new StageError(stage, new Error(PRIVATE_ERROR)) }); }, reportFailure: event => events.push(event) });
    await privateResponse(await handle(appRequest()), 503);
    assert.deepEqual(events, [{ stage }]);
  }
  await privateResponse(await harness({ reportFailure: () => { throw new Error(PRIVATE_ERROR); }, unsubscribe: async () => { throw new Error(PRIVATE_ERROR); } }).handle(appRequest({ ...APP_BODY, subscribe: false })), 503);
});
