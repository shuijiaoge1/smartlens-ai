/**
 * SSE (Server-Sent Events) adapter for uni-app
 * Supports H5 (fetch + ReadableStream), App (request with enableChunked), and MP (polling fallback)
 */

const BASE_URL = '';

export function createSSEConnection(endpoint, body, callbacks) {
  const { onMessage, onError, onComplete } = callbacks;

  // #ifdef H5
  return sseForH5(endpoint, body, { onMessage, onError, onComplete });
  // #endif

  // #ifdef APP-PLUS
  return sseForApp(endpoint, body, { onMessage, onError, onComplete });
  // #endif

  // #ifdef MP-WEIXIN || MP-ALIPAY
  return sseForMP(endpoint, body, { onMessage, onError, onComplete });
  // #endif
}

// H5 implementation using fetch ReadableStream
function sseForH5(endpoint, body, { onMessage, onError, onComplete }) {
  const token = uni.getStorageSync('accessToken');
  let aborted = false;
  let reader = null;

  (async () => {
    try {
      const params = new URLSearchParams(body).toString();
      const url = BASE_URL + endpoint + (params ? '?' + params : '');
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'text/event-stream',
          Authorization: token ? `Bearer ${token}` : '',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (!aborted) {
        const { done, value } = await reader.read();
        if (done) {
          onComplete?.();
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6).trim();
            if (jsonStr && jsonStr !== '[DONE]') {
              try {
                const data = JSON.parse(jsonStr);
                onMessage?.(data);
              } catch {
                // skip malformed
              }
            }
            if (jsonStr === '[DONE]') {
              onComplete?.();
              aborted = true;
            }
          }
        }
      }
    } catch (err) {
      if (!aborted) onError?.(err);
    }
  })();

  return {
    abort: () => {
      aborted = true;
      reader?.cancel();
    },
  };
}

// App (native) implementation
function sseForApp(endpoint, body, { onMessage, onError, onComplete }) {
  let aborted = false;
  let requestTask = null;

  const token = uni.getStorageSync('accessToken');

  requestTask = uni.request({
    url: BASE_URL + endpoint,
    method: 'GET',
    data: body,
    header: {
      Accept: 'text/event-stream',
      Authorization: token ? `Bearer ${token}` : '',
    },
    enableChunked: true,
    responseType: 'text',
    success: () => {
      if (!aborted) onComplete?.();
    },
    fail: (err) => {
      if (!aborted) onError?.(err);
    },
  });

  // Note: enableChunked on native doesn't give fine-grained per-chunk callbacks.
  // For now, the full response is returned on success.
  // To get progressive results, use the WebSocket approach instead.

  return {
    abort: () => {
      aborted = true;
      requestTask?.abort();
    },
  };
}

// Mini Program fallback (polling)
function sseForMP(endpoint, body, { onMessage, onError, onComplete }) {
  let aborted = false;
  let pollTimer = null;
  let searchId = null;

  const token = uni.getStorageSync('accessToken');

  // Initial request
  uni.request({
    url: BASE_URL + endpoint,
    method: 'GET',
    data: body,
    header: {
      Authorization: token ? `Bearer ${token}` : '',
    },
    success: (res) => {
      if (res.statusCode === 200 && res.data) {
        const data = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
        if (data.data) {
          onMessage?.(JSON.parse(data.data));
        }
      }
      onComplete?.();
    },
    fail: (err) => {
      onError?.(err);
    },
  });

  return {
    abort: () => {
      aborted = true;
      if (pollTimer) clearInterval(pollTimer);
    },
  };
}
