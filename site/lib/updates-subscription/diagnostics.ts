export type FailureStage = "trusted_ip" | "oidc" | "rate_limit" | "bot" | "record";
type GoogleReason = "IAM_PERMISSION_DENIED" | "ACCESS_TOKEN_SCOPE_INSUFFICIENT" | "SERVICE_DISABLED" | "BILLING_DISABLED" | "RATE_LIMIT_EXCEEDED";
export type FailureEvent = { stage: FailureStage; httpStatus?: number; grpcStatus?: number; reason?: GoogleReason };
export type FailureReporter = (event: FailureEvent) => void;

const stages = new Set<FailureStage>(["trusted_ip", "oidc", "rate_limit", "bot", "record"]);
const reasons = new Set<GoogleReason>(["IAM_PERMISSION_DENIED", "ACCESS_TOKEN_SCOPE_INSUFFICIENT", "SERVICE_DISABLED", "BILLING_DISABLED", "RATE_LIMIT_EXCEEDED"]);
const logFailure: FailureReporter = event => console.warn("updates_subscription_failure", event);
function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

// Preserve a known internal stage through SDK wrappers without exposing the
// original exception message, request configuration or credentials.
export class StageError extends Error {
  readonly stage: FailureStage;
  constructor(stage: FailureStage, cause: unknown) {
    super("Subscription dependency unavailable", { cause });
    this.stage = stage;
  }
}

export function reportStageFailure(stage: FailureStage, error?: unknown, reporter: FailureReporter = logFailure): void {
  const event: FailureEvent = { stage: stages.has(stage) ? stage : "rate_limit" };
  const seen = new Set<object>();
  try {
    let current = record(error);
    for (let depth = 0; current && depth < 4 && !seen.has(current); depth++) {
      seen.add(current);
      const knownStage = current instanceof StageError ? current.stage : undefined;
      if (knownStage && stages.has(knownStage)) event.stage = knownStage;
      const response = record(current.response);
      for (const status of [current.httpStatusCode, response?.status, current.status]) {
        if (typeof status === "number" && Number.isInteger(status) && status >= 400 && status <= 599) event.httpStatus ??= status;
      }
      const code = current.code;
      if (typeof code === "number" && Number.isInteger(code) && code >= 1 && code <= 16) event.grpcStatus ??= code;
      const provider = record(record(response?.data)?.error);
      const details = Array.isArray(provider?.details) ? provider.details.slice(0, 8) : [];
      for (const detail of [current, ...details]) {
        const reason = record(detail)?.reason;
        if (typeof reason === "string" && reasons.has(reason as GoogleReason)) event.reason ??= reason as GoogleReason;
      }
      current = record(current.cause);
    }
  } catch {
    // Even unusual SDK objects/getters cannot affect the request outcome.
  }
  try { reporter(event); } catch { /* Observability must never fail a request. */ }
}
