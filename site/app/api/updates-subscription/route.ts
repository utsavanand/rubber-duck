import { verifyVisitor } from "../../../lib/updates-subscription/bot.ts";
import { readSubscriptionConfig, readSiteOrigin } from "../../../lib/updates-subscription/config.ts";
import { createGoogleServices } from "../../../lib/updates-subscription/google.ts";
import { createSubscriptionHandler } from "../../../lib/updates-subscription/handler.ts";
import { createRateLimiter } from "../../../lib/updates-subscription/rate-limit.ts";
import { createSubscriberStore } from "../../../lib/updates-subscription/subscribers.ts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request: Request) {
  const config = readSubscriptionConfig(process.env);
  let database: ReturnType<typeof createGoogleServices>["database"] | undefined;
  // The handler reaches storage only after validation and the bot check, so
  // rejected requests never build a Google client. Until the owner turns
  // collection on, storage throws and the caller gets the retryable 503.
  const storage = () => {
    if (!config) throw new Error("Subscriptions are not enabled");
    database ??= createGoogleServices(config).database;
    return { database, secret: { hmacSecret: config.rateSecret } };
  };
  try {
    return await createSubscriptionHandler({ allowedOrigin: readSiteOrigin(process.env) ?? "" }, {
      verifyBot: verifyVisitor,
      rateLimit: async (incoming, email) => { const { database, secret } = storage(); return createRateLimiter(secret, database)(incoming, email); },
      subscribe: async details => { const { database, secret } = storage(); await createSubscriberStore(secret, database).subscribe(details); },
      unsubscribe: async email => { const { database, secret } = storage(); await createSubscriberStore(secret, database).unsubscribe(email); },
    })(request);
  } finally {
    if (database) void database.terminate().catch(() => {});
  }
}
