// Talks to the assistant function (netlify/functions/assistant.mts) and hands chats over to people.

export type ChatTurn = { role: "user" | "assistant"; text: string };
export type AssistantError = "busy" | "declined" | "unavailable";

/** Set at build time in next.config.ts: on only when the assistant is enabled and an API key exists. */
export const assistantEnabled = process.env.ASSISTANT_READY === "true";
export const MAX_QUESTION = 1000;

const ENDPOINT = "/api/assistant";
const DRAFT_KEY = "ri_contact_draft";

/** Sends the conversation and calls `onText` with each new piece. Resolves to an error code, or undefined when complete. */
export async function askAssistant(
  turns: ChatTurn[], onText: (text: string) => void, signal: AbortSignal,
): Promise<AssistantError | undefined> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: turns }),
    signal,
  });
  if (response.status === 429) return "busy";
  if (!response.ok || !response.body) return "unavailable";

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return "unavailable"; // cut off before the "done" line
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line) continue;
      const event = JSON.parse(line);
      if (event.type === "text") onText(event.text);
      else if (event.type === "done") return undefined;
      else if (event.type === "error") return event.code;
    }
  }
}

/** Short summary for the sales team: what the visitor asked and which products came up. */
export function summarizeChat(turns: ChatTurn[], maxLength = 1200) {
  const questions = turns.filter((turn) => turn.role === "user").map((turn) => `- ${turn.text.trim().replace(/\s+/g, " ")}`);
  const products = new Set<string>();
  for (const turn of turns) {
    if (turn.role !== "assistant") continue;
    for (const match of turn.text.matchAll(/\[([^\]]+)\]\(\/equipments\/[^)\s]+\)/g)) products.add(match[1]);
  }
  const text = [
    "Hello, I used the assistant on your website and would like to talk to your team.",
    questions.length ? `My questions:\n${questions.join("\n")}` : "",
    products.size ? `Products discussed: ${[...products].join(", ")}` : "",
  ].filter(Boolean).join("\n\n");
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

/** Keeps the summary in this browser tab so the contact form can fill it in. */
export function saveContactDraft(message: string) {
  try { sessionStorage.setItem(DRAFT_KEY, message); } catch { /* storage blocked: the form just starts empty */ }
}

/** Returns the saved summary once. */
export function takeContactDraft() {
  try {
    const draft = sessionStorage.getItem(DRAFT_KEY);
    sessionStorage.removeItem(DRAFT_KEY);
    return draft;
  } catch {
    return null;
  }
}
