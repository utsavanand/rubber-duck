import { createHmac } from "node:crypto";
import { Timestamp, type Firestore } from "@google-cloud/firestore";
import type { SubscriptionSource } from "./handler.ts";

// One document per address, keyed by a keyed hash so the address never appears
// in a path. Subscribing twice rewrites the same document; unsubscribing an
// address that is not there deletes nothing and succeeds. Records have no
// expiry: they stay until the person unsubscribes. The operator reads them in
// the private Firestore console; there is no read API.
export function createSubscriberStore(config: { hmacSecret: string }, database: Firestore, clock: () => number = Date.now) {
  const document = (email: string) => database.collection("ducktermUpdateSubscribers")
    .doc(createHmac("sha256", config.hmacSecret).update(`subscriber\0${email.toLowerCase()}`).digest("hex"));
  return {
    async subscribe(details: { email: string; source: SubscriptionSource; appVersion?: string }): Promise<void> {
      await document(details.email).set({ version: 1, ...details, subscribedAt: Timestamp.fromMillis(clock()) });
    },
    async unsubscribe(email: string): Promise<void> {
      await document(email).delete();
    },
  };
}
