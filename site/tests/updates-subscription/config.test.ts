import assert from "node:assert/strict";
import { test } from "node:test";
import { readSubscriptionConfig, readSiteOrigin } from "../../lib/updates-subscription/config.ts";

const ORIGIN = "https://duckworks.utsava.dev";
const DEPLOYMENT_HOST = "rubber-duck-ab12cd345-utsavs-projects-b9d729c7.vercel.app";
const env = {
  VERCEL_ENV: "production", UPDATES_SUBSCRIPTION_ENABLED: "true",
  CODE_DOWNLOAD_ORIGIN: ORIGIN, GCP_PROJECT_ID: "test-downloads",
  GCP_PROJECT_NUMBER: "123456789012", GCP_SERVICE_ACCOUNT_EMAIL: "downloads@test-downloads.iam.gserviceaccount.com",
  GCP_WORKLOAD_IDENTITY_POOL_ID: "duckterm-vercel", GCP_WORKLOAD_IDENTITY_POOL_PROVIDER_ID: "production",
  GCP_FIRESTORE_DATABASE: "duckterm-downloads",
  CODE_DOWNLOAD_RATE_SECRET: "synthetic-test-secret-never-used-in-production",
};

test("download origin defaults to canonical independently of capture configuration", () => {
  assert.equal(readSiteOrigin({}), ORIGIN);
  assert.equal(readSiteOrigin({ CODE_DOWNLOAD_ORIGIN: ORIGIN }), ORIGIN);
  assert.equal(readSiteOrigin({ VERCEL_URL: DEPLOYMENT_HOST }), ORIGIN);
  assert.equal(readSubscriptionConfig({}), null);
  assert.equal(readSiteOrigin({ ...env, UPDATES_SUBSCRIPTION_ENABLED: "false" }), ORIGIN);
});

test("capture requires production, its explicit enable switch and complete Google/rate configuration", () => {
  assert.ok(readSubscriptionConfig(env));
  for (const key of Object.keys(env).filter(key => key !== "CODE_DOWNLOAD_ORIGIN")) {
    const missing: Record<string, string | undefined> = { ...env }; delete missing[key];
    assert.equal(readSubscriptionConfig(missing), null, key);
  }
  assert.ok(readSubscriptionConfig({ ...env, CODE_DOWNLOAD_ORIGIN: undefined }));
  for (const VERCEL_ENV of [undefined, "", "preview", "development", "Production"]) assert.equal(readSubscriptionConfig({ ...env, VERCEL_ENV }), null);
  for (const UPDATES_SUBSCRIPTION_ENABLED of [undefined, "", "false", "TRUE", " true "]) assert.equal(readSubscriptionConfig({ ...env, UPDATES_SUBSCRIPTION_ENABLED }), null);
});

test("capture never reads Gmail credentials or the obsolete mail enable switch", () => {
  const guarded = new Proxy<Record<string, string | undefined>>({ ...env }, {
    get(target, property) {
      if (typeof property === "string" && (property.startsWith("GMAIL_") || property === "CODE_DOWNLOAD_ENABLED")) throw new Error("Obsolete mail configuration was accessed");
      return Reflect.get(target, property);
    },
  });
  assert.deepEqual(readSubscriptionConfig(guarded), readSubscriptionConfig(env));
  assert.equal(readSiteOrigin(guarded), ORIGIN);
  const result = readSubscriptionConfig({ ...env, CODE_DOWNLOAD_ENABLED: "false", GMAIL_FROM: "invalid", GMAIL_REFRESH_TOKEN: "", GMAIL_CLIENT_ID: "", GMAIL_CLIENT_SECRET: "" });
  assert.deepEqual(result, readSubscriptionConfig(env));
  for (const key of ["from", "clientId", "clientSecret", "refreshToken"]) assert.equal(key in result!, false);
});

test("download config rejects arbitrary origins, mismatched Google identities and weak rate secrets", () => {
  for (const change of [
    { CODE_DOWNLOAD_ORIGIN: "https://attacker.invalid" },
    { GCP_SERVICE_ACCOUNT_EMAIL: "downloads@other-project.iam.gserviceaccount.com" },
    { GCP_PROJECT_NUMBER: "1234/../../" }, { GCP_FIRESTORE_DATABASE: "(default)" },
    { CODE_DOWNLOAD_RATE_SECRET: "short" }, { GCP_PROJECT_ID: " test-downloads" },
  ]) assert.equal(readSubscriptionConfig({ ...env, ...change }), null);
  for (const CODE_DOWNLOAD_ORIGIN of ["https://duckteams.utsava.dev", "", "https://duckworks.utsava.dev/", "https://duckworks.utsava.dev.attacker.invalid", "http://duckworks.utsava.dev", "null"]) assert.equal(readSiteOrigin({ CODE_DOWNLOAD_ORIGIN }), null);
});

test("staged production requires explicit deployment mode and its exact immutable server hostname", () => {
  const canonical = readSubscriptionConfig(env);
  assert.ok(canonical);
  assert.deepEqual(readSubscriptionConfig({ ...env, VERCEL_URL: DEPLOYMENT_HOST }), canonical);
  const candidateEnv = { ...env, CODE_DOWNLOAD_ORIGIN: "deployment", VERCEL_URL: DEPLOYMENT_HOST };
  assert.equal(readSiteOrigin(candidateEnv), `https://${DEPLOYMENT_HOST}`);
  assert.deepEqual(readSubscriptionConfig(candidateEnv), { ...canonical, origin: `https://${DEPLOYMENT_HOST}` });
  for (const CODE_DOWNLOAD_ORIGIN of ["Deployment", "deployment ", DEPLOYMENT_HOST, `https://${DEPLOYMENT_HOST}`]) {
    assert.equal(readSiteOrigin({ ...candidateEnv, CODE_DOWNLOAD_ORIGIN }), null);
    assert.equal(readSubscriptionConfig({ ...candidateEnv, CODE_DOWNLOAD_ORIGIN }), null);
  }
});

test("staged origin rejects foreign projects, teams, branch aliases and URL syntax tricks", () => {
  for (const VERCEL_URL of [
    undefined, "", "duckworks.utsava.dev", "rubber-duck-nine.vercel.app",
    "rubber-duck-git-main-utsavs-projects-b9d729c7.vercel.app",
    "rubber-duck-ab12cd345-other-team.vercel.app",
    "other-project-ab12cd345-utsavs-projects-b9d729c7.vercel.app",
    DEPLOYMENT_HOST.replace("ab12cd345", "ab12cd34"), DEPLOYMENT_HOST.replace("ab12cd345", "ab12cd3456"),
    DEPLOYMENT_HOST.toUpperCase(), `www.${DEPLOYMENT_HOST}`, `${DEPLOYMENT_HOST}.`,
    `https://${DEPLOYMENT_HOST}`, `${DEPLOYMENT_HOST}:443`, `${DEPLOYMENT_HOST}/`, `${DEPLOYMENT_HOST}/api`,
    `${DEPLOYMENT_HOST}?test=1`, `${DEPLOYMENT_HOST}#test`, `${DEPLOYMENT_HOST}.attacker.invalid`,
    `${DEPLOYMENT_HOST}@attacker.invalid`, `user@${DEPLOYMENT_HOST}`, ` ${DEPLOYMENT_HOST}`, `${DEPLOYMENT_HOST} `,
    `${DEPLOYMENT_HOST}\n`, `${DEPLOYMENT_HOST}\r\n`, DEPLOYMENT_HOST.replace("ab12cd345", "ab12 cd345"),
  ]) {
    const candidate = { ...env, CODE_DOWNLOAD_ORIGIN: "deployment", VERCEL_URL };
    assert.equal(readSiteOrigin(candidate), null, JSON.stringify(VERCEL_URL));
    assert.equal(readSubscriptionConfig(candidate), null, JSON.stringify(VERCEL_URL));
  }
});

test("a staged origin cannot enable capture on preview or development deployments", () => {
  for (const VERCEL_ENV of [undefined, "", "preview", "development"]) {
    const candidate = { ...env, CODE_DOWNLOAD_ORIGIN: "deployment", VERCEL_URL: DEPLOYMENT_HOST, VERCEL_ENV };
    assert.equal(readSiteOrigin(candidate), null);
    assert.equal(readSubscriptionConfig(candidate), null);
  }
});
