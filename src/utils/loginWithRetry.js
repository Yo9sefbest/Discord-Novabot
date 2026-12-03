const TRANSIENT_NETWORK_CODES = new Set([
  'UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_HEADERS_TIMEOUT',
  'UND_ERR_SOCKET',
  'ECONNRESET',
  'ETIMEDOUT',
  'EAI_AGAIN',
  'ENETUNREACH',
]);

function isTransientNetworkError(error) {
  for (let current = error; current; current = current.cause) {
    if (current.status >= 500 || current.name === 'ConnectTimeoutError' || TRANSIENT_NETWORK_CODES.has(current.code)) {
      return true;
    }
  }
  return false;
}

function retryDelay(attempt, maxDelayMs = 60_000) {
  const exponent = Math.min(Math.max(attempt - 1, 0), 10);
  return Math.min(maxDelayMs, 1_000 * (2 ** exponent));
}

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function loginWithRetry(createClient, token, { wait = sleep, warn = console.warn, maxDelayMs = 60_000 } = {}) {
  let attempt = 0;

  while (true) {
    const client = createClient();
    try {
      await client.login(token);
      return client;
    } catch (error) {
      if (!isTransientNetworkError(error)) throw error;

      attempt++;
      const delay = retryDelay(attempt, maxDelayMs);
      const reason = error.code || error.name || 'network error';
      warn(`[startup] Discord is temporarily unreachable (${reason}). Retrying in ${Math.ceil(delay / 1000)}s (attempt ${attempt}).`);
      await wait(delay);
    }
  }
}

module.exports = { isTransientNetworkError, retryDelay, loginWithRetry };
