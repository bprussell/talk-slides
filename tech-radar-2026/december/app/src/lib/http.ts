import { config } from "./config";
import { logger } from "./logger";

export interface HttpOptions extends RequestInit {
  /** Abort the request after this many milliseconds. Defaults to config.httpTimeoutMs. */
  timeoutMs?: number;
  /** Retries for network errors and 5xx responses. Defaults to 2. */
  retries?: number;
}

/** The service token goes only to internal services, never to third-party APIs. */
function authHeader(url: string | URL): Record<string, string> {
  const host = new URL(url).hostname;
  return host.endsWith(".internal.example") ? { Authorization: `Bearer ${config.serviceToken}` } : {};
}

/**
 * The team's HTTP client for all outbound requests, internal and third-party.
 * Same call shape as fetch(), plus:
 * - a timeout on every request
 * - retries with backoff for network errors and 5xx responses
 * - the service auth header for internal hosts
 * - request logging
 */
export async function httpClient(url: string | URL, options: HttpOptions = {}): Promise<Response> {
  const { timeoutMs = config.httpTimeoutMs, retries = 2, headers, ...init } = options;

  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, {
        ...init,
        headers: { ...authHeader(url), ...headers },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (response.status >= 500 && attempt < retries) {
        throw new Error(`HTTP ${response.status}`);
      }
      logger.debug("http", { url: String(url), status: response.status, attempt });
      return response;
    } catch (error) {
      if (attempt >= retries) throw error;
      logger.warn("http retry", { url: String(url), attempt, error: String(error) });
      await new Promise((resolve) => setTimeout(resolve, 200 * 2 ** attempt));
    }
  }
}
