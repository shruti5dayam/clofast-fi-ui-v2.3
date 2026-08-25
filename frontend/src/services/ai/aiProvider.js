// Provider abstraction. The UI and chatService never talk to Ollama (or any
// future provider) directly — they go through this factory, so swapping or
// adding a provider later never requires touching React components.
//
//   Chat UI -> chatService -> AI Provider -> Ollama Provider -> localhost:11434
//
// Only "ollama" is implemented in this iteration. VITE_AI_PROVIDER exists so
// the wiring for future providers (openai, anthropic, ...) is already in
// place without inventing them now.
import { ollamaProvider } from './ollamaProvider.js';

const PROVIDERS = {
  ollama: ollamaProvider,
};

const configuredProviderId = import.meta.env.VITE_AI_PROVIDER || 'ollama';

export function getAIProvider() {
  return PROVIDERS[configuredProviderId] || ollamaProvider;
}
