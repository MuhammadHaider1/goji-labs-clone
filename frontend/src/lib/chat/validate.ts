import type { ChatTurn } from "./types";

export const maxMessages = 20;
export const maxMessageLength = 2000;
export const maxConversationLength = 14000;

export function parseMessages(value: unknown, options: { requireUser?: boolean } = {}): ChatTurn[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > maxMessages) return null;
  const messages: ChatTurn[] = [];
  let total = 0;
  for (const entry of value) {
    if (!entry || typeof entry !== "object") return null;
    const { role, content } = entry as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string") return null;
    const text = content.trim();
    if (!text || text.length > maxMessageLength || text.includes("\0")) return null;
    total += text.length;
    if (total > maxConversationLength) return null;
    messages.push({ role, content: text });
  }
  if (options.requireUser === false) return messages;
  return messages[messages.length - 1].role === "user" ? messages : null;
}
