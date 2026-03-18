/**
 * Structured logger - JSON output for production, safe secret redaction.
 * Use correlation IDs (analysisRunId, jobId, deliveryId) where available.
 */

const SENSITIVE_KEYS = [
  "password",
  "secret",
  "token",
  "authorization",
  "privateKey",
  "private_key",
  "apiKey",
  "api_key",
];

function redact(obj: unknown): unknown {
  if (obj == null) return obj;
  if (typeof obj === "string") return obj;
  if (Array.isArray(obj)) return obj.map(redact);
  if (typeof obj === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      const lower = k.toLowerCase();
      if (SENSITIVE_KEYS.some((s) => lower.includes(s))) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = redact(v);
      }
    }
    return out;
  }
  return obj;
}

export interface LogContext {
  service?: string;
  correlationId?: string;
  analysisRunId?: string;
  jobId?: string;
  jobName?: string;
  deliveryId?: string;
  [key: string]: unknown;
}

function formatEntry(
  level: string,
  message: string,
  context?: LogContext,
  meta?: object
): string {
  const metaObj =
    meta && Object.keys(meta).length > 0 ? (redact(meta) as Record<string, unknown>) : {};
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
    ...metaObj,
  };
  return JSON.stringify(entry);
}

export function createLogger(service: string) {
  return {
    info(message: string, context?: LogContext, meta?: object) {
      const line = formatEntry("info", message, { service, ...context }, meta);
      console.log(line);
    },
    warn(message: string, context?: LogContext, meta?: object) {
      const line = formatEntry("warn", message, { service, ...context }, meta);
      console.warn(line);
    },
    error(message: string, context?: LogContext, meta?: object) {
      const line = formatEntry("error", message, { service, ...context }, meta);
      console.error(line);
    },
    debug(message: string, context?: LogContext, meta?: object) {
      if (process.env.NODE_ENV === "production") return;
      const line = formatEntry("debug", message, { service, ...context }, meta);
      console.debug(line);
    },
    child(ctx: LogContext) {
      return this.withContext(ctx);
    },
    withContext(ctx: LogContext) {
      return {
        info: (m: string, c?: LogContext, meta?: object) =>
          createLogger(service).info(m, { ...ctx, ...c }, meta),
        warn: (m: string, c?: LogContext, meta?: object) =>
          createLogger(service).warn(m, { ...ctx, ...c }, meta),
        error: (m: string, c?: LogContext, meta?: object) =>
          createLogger(service).error(m, { ...ctx, ...c }, meta),
        debug: (m: string, c?: LogContext, meta?: object) =>
          createLogger(service).debug(m, { ...ctx, ...c }, meta),
      };
    },
  };
}

export const logger = createLogger("repq1");
