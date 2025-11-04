export type LogLevel = "debug" | "info" | "warn" | "error";

const PREFIX = "[pipeline]";

function format(level: LogLevel, message: string, extras?: unknown[]): string {
  const tail = extras && extras.length > 0 ? extras.map((item) => JSON.stringify(item)).join(" ") : "";
  return tail ? `${PREFIX} ${level.toUpperCase()} ${message} ${tail}` : `${PREFIX} ${level.toUpperCase()} ${message}`;
}

export const logger = {
  debug(message: string, ...extras: unknown[]) {
    if (process.env.LOG_LEVEL === "debug") {
      console.debug(format("debug", message, extras));
    }
  },
  info(message: string, ...extras: unknown[]) {
    console.info(format("info", message, extras));
  },
  warn(message: string, ...extras: unknown[]) {
    console.warn(format("warn", message, extras));
  },
  error(message: string, ...extras: unknown[]) {
    console.error(format("error", message, extras));
  },
};
