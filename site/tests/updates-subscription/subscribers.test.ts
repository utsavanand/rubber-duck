import assert from "node:assert/strict";
import { test } from "node:test";
import { Timestamp, type Firestore } from "@google-cloud/firestore";
import { createSubscriberStore } from "../../lib/updates-subscription/subscribers.ts";

const SECRET = "test-only-high-entropy-hmac-secret-32-bytes";
const NOW = 1_800_000_000_000;

function fixture() {
  const rows = new Map<string, Record<string, unknown>>();
  const database = {
    collection(name: string) {
      return { doc: (id: string) => ({
        async set(value: Record<string, unknown>) { rows.set(`${name}/${id}`, value); },
        async delete() { rows.delete(`${name}/${id}`); },
      }) };
    },
  };
  return { rows, store: createSubscriberStore({ hmacSecret: SECRET }, database as unknown as Firestore, () => NOW) };
}

test("a subscriber is one document whose path holds a keyed hash, not the address", async () => {
  const { rows, store } = fixture();
  await store.subscribe({ email: "Ada.Lovelace+Pilot@gmail.com", source: "app", appVersion: "0.4.230" });
  assert.equal(rows.size, 1);
  const [[path, value]] = [...rows];
  assert.match(path, /^ducktermUpdateSubscribers\/[0-9a-f]{64}$/);
  assert.deepEqual(value, { version: 1, email: "Ada.Lovelace+Pilot@gmail.com", source: "app", appVersion: "0.4.230", subscribedAt: Timestamp.fromMillis(NOW) });
  assert.equal("expireAt" in value, false, "subscriptions are kept until unsubscribe");
});

test("subscribing again in another letter case rewrites the same document, and a site signup stores no app version", async () => {
  const { rows, store } = fixture();
  await store.subscribe({ email: "Ada@Business.dev", source: "app", appVersion: "0.4.230" });
  await store.subscribe({ email: "ada@business.dev", source: "site" });
  assert.equal(rows.size, 1);
  assert.deepEqual([...rows.values()][0], { version: 1, email: "ada@business.dev", source: "site", subscribedAt: Timestamp.fromMillis(NOW) });
});

test("unsubscribe deletes that address only, and succeeds when it was never subscribed", async () => {
  const { rows, store } = fixture();
  await store.subscribe({ email: "ada@business.dev", source: "site" });
  await store.subscribe({ email: "grace@business.dev", source: "site" });
  await store.unsubscribe("ADA@business.dev");
  await store.unsubscribe("nobody@business.dev");
  assert.deepEqual([...rows.values()].map(row => row.email), ["grace@business.dev"]);
});
