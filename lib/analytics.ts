export type AnalyticsEventName =
  | "profile_started"
  | "profile_completed"
  | "demo_profile_loaded"
  | "plan_generated"
  | "action_viewed"
  | "action_completed"
  | "dispute_started"
  | "report_rechecked";

export type SafeAnalyticsValue = string | number | boolean;
export type SafeAnalyticsProperties = Record<string, SafeAnalyticsValue>;

/**
 * Strict allowlist of non-PII, non-financial metadata properties.
 * Any score, rupee balance, limit, PAN, Aadhaar, name, loan ID, or
 * dispute message content is stripped before dispatch.
 */
const ALLOWED_PROPERTY_KEYS = new Set<string>([
  "experiment_variant",
  "is_demo",
  "has_score_provided",
  "discrepancy_category",
  "finding_count",
  "accuracy_count",
  "behavioural_count",
  "action_kind",
  "action_status",
  "priority_rank",
  "target_percent",
  "dispute_status",
  "recheck_outcome",
]);

const PAN_OR_AADHAAR_REGEX = /(\b[A-Z]{5}[0-9]{4}[A-Z]\b|\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b)/i;

export function sanitizeAnalyticsProperties(
  rawProps?: Record<string, unknown>,
): SafeAnalyticsProperties {
  if (!rawProps) return {};
  const sanitized: SafeAnalyticsProperties = {};

  for (const [key, value] of Object.entries(rawProps)) {
    if (!ALLOWED_PROPERTY_KEYS.has(key)) continue;

    if (typeof value === "boolean") {
      sanitized[key] = value;
    } else if (typeof value === "number" && Number.isFinite(value)) {
      if (key === "target_percent" || key === "finding_count" || key === "accuracy_count" || key === "behavioural_count" || key === "priority_rank") {
        sanitized[key] = Math.round(value);
      }
    } else if (typeof value === "string") {
      const trimmed = value.trim();
      if (trimmed.length > 0 && trimmed.length <= 64 && !PAN_OR_AADHAAR_REGEX.test(trimmed)) {
        sanitized[key] = trimmed;
      }
    }
  }

  return sanitized;
}

export interface AnalyticsTransport {
  send(event: AnalyticsEventName, properties: SafeAnalyticsProperties): void;
}

let memoryDistinctId: string | null = null;

function getEphemeralDistinctId(): string {
  if (!memoryDistinctId) {
    memoryDistinctId =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `anon-${crypto.randomUUID()}`
        : `anon-${Math.random().toString(36).slice(2, 10)}`;
  }
  return memoryDistinctId;
}

function getPostHogConfig(): { apiKey: string; host: string } | null {
  const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
  if (!apiKey) return null;
  const host =
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim().replace(/\/+$/, "") ||
    "https://us.i.posthog.com";
  return { apiKey, host };
}

export function isAnalyticsEnabled(): boolean {
  return getPostHogConfig() !== null;
}

const defaultPostHogTransport: AnalyticsTransport = {
  send(event, properties) {
    if (typeof window === "undefined" || typeof fetch !== "function") {
      return;
    }
    const config = getPostHogConfig();
    if (!config) return;

    try {
      void fetch(`${config.host}/capture/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          api_key: config.apiKey,
          event,
          distinct_id: getEphemeralDistinctId(),
          properties: {
            ...properties,
            $lib: "scoreloop-web-minimal",
          },
        }),
        keepalive: true,
      }).catch(() => {
        // Degrade gracefully when network/analytics is blocked
      });
    } catch {
      // Never throw from analytics
    }
  },
};

/**
 * Track a workflow event safely. No-op when NEXT_PUBLIC_POSTHOG_KEY is unset.
 */
export function trackEvent(
  event: AnalyticsEventName,
  rawProperties?: Record<string, unknown>,
  transport: AnalyticsTransport = defaultPostHogTransport,
): SafeAnalyticsProperties | null {
  const safeProps = sanitizeAnalyticsProperties(rawProperties);
  try {
    transport.send(event, safeProps);
  } catch {
    return null;
  }
  return safeProps;
}
