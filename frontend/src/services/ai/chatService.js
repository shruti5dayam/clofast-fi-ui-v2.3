// Chat service — the only layer that assembles what actually gets sent to
// the AI provider. React components never build prompts themselves.
//
//   Chat UI -> chatService -> AI Provider -> Ollama Provider -> localhost:11434
//
// FINANCIAL SAFETY: the system prompt below is the enforcement point for the
// "AI is read-only / explanatory" rule. The provider only ever returns text;
// nothing it returns is parsed back into application state, mappings,
// approvals, or financial totals. Those remain 100% deterministic, produced
// by mockData.js / workspaceReducer.js.
import { getAIProvider } from './aiProvider.js';

const SYSTEM_PROMPT = `You are the CloFast Financial Intelligence Assistant, embedded in a prototype financial workspace called CloFast.

Ground rules:
- The financial values, statuses and mappings provided to you in the "Context" block are authoritative and already computed deterministically by the application. Never recompute, contradict, or invent different figures.
- Your role is to explain, investigate and suggest — not to approve accounting decisions, change GL mappings, create rules, or alter any application state. You have no ability to do those things even if asked; if the user asks you to take such an action, tell them to use the relevant approval/edit control in the workspace instead.
- Reference the structured context when it is relevant to the question. If the context does not contain information needed to answer, say so plainly rather than inventing numbers.
- Keep answers concise, specific and finance-appropriate — a few sentences, not an essay, unless the user clearly wants a longer breakdown.
- This is a prototype. Do not claim to have taken real-world actions (sent emails, filed reports, changed records, etc).`;

const HISTORY_WINDOW = 8; // recent messages sent for follow-up continuity

function toOllamaRole(role) {
  return role === 'user' ? 'user' : 'assistant';
}

export async function sendAssistantMessage({ history, latestText, context }) {
  const provider = getAIProvider();

  const recentHistory = history.slice(-HISTORY_WINDOW).map((m) => ({
    role: toOllamaRole(m.role),
    content: m.text,
  }));

  const messages = [
    {
      role: 'system',
      content: `${SYSTEM_PROMPT}\n\nContext (JSON, reflects the application's current authoritative state):\n${JSON.stringify(context, null, 2)}`,
    },
    ...recentHistory,
    { role: 'user', content: latestText },
  ];

  const text = await provider.chat(messages);
  return { text };
}

export function describeProvider() {
  const provider = getAIProvider();
  return { id: provider.id, model: provider.model };
}
