export const config = {
  serviceToken: process.env.SERVICE_TOKEN ?? "dev-token",
  httpTimeoutMs: Number(process.env.HTTP_TIMEOUT_MS ?? 5000),
  logLevel: process.env.LOG_LEVEL ?? "info",
};
