import { config } from "./config";

const levels = ["debug", "info", "warn", "error"] as const;
type Level = (typeof levels)[number];

function log(level: Level, message: string, fields: Record<string, unknown> = {}) {
  if (levels.indexOf(level) < levels.indexOf(config.logLevel as Level)) return;
  process.stderr.write(JSON.stringify({ level, message, ...fields, time: new Date().toISOString() }) + "\n");
}

export const logger = {
  debug: (message: string, fields?: Record<string, unknown>) => log("debug", message, fields),
  info: (message: string, fields?: Record<string, unknown>) => log("info", message, fields),
  warn: (message: string, fields?: Record<string, unknown>) => log("warn", message, fields),
  error: (message: string, fields?: Record<string, unknown>) => log("error", message, fields),
};
