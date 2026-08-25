// Local Ollama provider. This is the only AI integration in this iteration —
// no cloud LLM provider is called from anywhere in the app.
//
// Requests go to the relative path "/ollama/api/chat", which the Vite dev
// server proxies to VITE_OLLAMA_BASE_URL (see vite.config.js). This avoids
// browser CORS issues without introducing a backend server of our own.
//
// The provider is intentionally "dumb": it only knows how to send a messages
// array to Ollama's /api/chat endpoint and return the assistant's reply text.
// All CloFast-specific behavior (system prompt, context, navigation intent,
// financial safety framing) lives in chatService.js, one layer up.

const OLLAMA_MODEL = import.meta.env.VITE_OLLAMA_MODEL || 'qwen3:4b';
const REQUEST_TIMEOUT_MS = 25000;

export const ollamaProvider = {
  id: 'ollama',
  model: OLLAMA_MODEL,

  async chat(messages) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response;
    try {
      response = await fetch('/ollama/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: OLLAMA_MODEL,
          messages,
          stream: false,
        }),
        signal: controller.signal,
      });
    } catch (networkError) {
      clearTimeout(timeout);
      const err = new Error('CloFast AI is unavailable.');
      err.code = 'PROVIDER_UNAVAILABLE';
      err.cause = networkError;
      throw err;
    }
    clearTimeout(timeout);

    if (!response.ok) {
      const err = new Error(`Ollama request failed (${response.status}).`);
      err.code = response.status === 404 ? 'MODEL_NOT_FOUND' : 'PROVIDER_ERROR';
      throw err;
    }

    let data;
    try {
      data = await response.json();
    } catch (parseError) {
      const err = new Error('CloFast AI returned an unreadable response.');
      err.code = 'PROVIDER_ERROR';
      err.cause = parseError;
      throw err;
    }

    const text = data?.message?.content;
    if (!text) {
      const err = new Error('CloFast AI returned an empty response.');
      err.code = 'PROVIDER_ERROR';
      throw err;
    }

    return text.trim();
  },
};
