"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { MessageCircle, Send, Square, X } from "lucide-react";
import { company } from "../data/company";
import { intlPhone } from "../data/phone";
import { track } from "../services/analytics";
import {
  askAssistant, MAX_QUESTION, saveContactDraft, summarizeChat, type AssistantError, type ChatTurn,
} from "../services/assistant";
import PhoneLink from "./PhoneLink";

const SUGGESTIONS = [
  "What do I need to run thyroid tests?",
  "Which machine is right for CBC?",
  "Compare your automatic biochemistry analyzers",
  "ডায়াবেটিস পরীক্ষার জন্য কী মেশিন লাগবে?",
];

const ERRORS: Record<AssistantError, string> = {
  busy: "The assistant is busy right now. Please try again in a minute, or call us:",
  declined: "I can’t help with that one. Our team can:",
  unavailable: "Sorry, something went wrong. Please try again, or call us:",
};

// Answers may use **bold**, "- " bullets and links. Links are limited to pages of this site.
const INTERNAL = /^\/(equipments|reagent|contact|img\/products)([/?#]|$)/;

function inline(text: string, onNavigate: () => void): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={index}>{inline(part.slice(2, -2), onNavigate)}</strong>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (!link) return <Fragment key={index}>{part}</Fragment>;
    if (!INTERNAL.test(link[2])) return <Fragment key={index}>{link[1]}</Fragment>;
    return link[2].endsWith(".pdf")
      ? <a key={index} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>
      : <Link key={index} href={link[2]} onClick={onNavigate}>{link[1]}</Link>;
  });
}

function Answer({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  let previousBlank = true;
  for (const line of text.split("\n")) {
    const blank = !line.trim();
    if (!blank) {
      const bullet = line.match(/^\s*[-*•]\s+(.*)/);
      const last = blocks.at(-1);
      if (last && last.list === Boolean(bullet) && (bullet || !previousBlank)) last.lines.push(bullet ? bullet[1] : line);
      else blocks.push({ list: Boolean(bullet), lines: [bullet ? bullet[1] : line] });
    }
    previousBlank = blank;
  }
  return blocks.map((block, index) => (block.list
    ? <ul key={index}>{block.lines.map((line, i) => <li key={i}>{inline(line, onNavigate)}</li>)}</ul>
    : <p key={index}>{block.lines.map((line, i) => <Fragment key={i}>{i > 0 && <br />}{inline(line, onNavigate)}</Fragment>)}</p>));
}

/** Floating chat that answers from the product catalogue and hands over to the sales team. */
export default function Assistant() {
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AssistantError | null>(null);
  const request = useRef<AbortController | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => { if (open) input.current?.focus(); }, [open]);
  useEffect(() => () => request.current?.abort(), []);
  // Follow the answer as it is written
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [turns, error, open]);

  const close = () => {
    setOpen(false);
    launcher.current?.focus();
  };
  // On phones the panel covers the page, so following a link closes it
  const onNavigate = () => { if (window.matchMedia("(max-width: 640px)").matches) setOpen(false); };

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || busy) return;
    // A question that got no answer is replaced, so the conversation keeps alternating
    const history: ChatTurn[] = [...(turns.at(-1)?.role === "user" ? turns.slice(0, -1) : turns), { role: "user", text }];
    setTurns(history);
    setDraft("");
    setError(null);
    setBusy(true);
    const controller = new AbortController();
    request.current = controller;
    let answer = "";
    try {
      const failed = await askAssistant(history, (piece) => {
        answer += piece;
        setTurns([...history, { role: "assistant", text: answer }]);
      }, controller.signal);
      if (failed) setError(failed);
    } catch {
      if (!controller.signal.aborted) setError("unavailable");
    }
    setBusy(false);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(draft);
  };

  const summary = summarizeChat(turns);
  const waiting = busy && turns.at(-1)?.role === "user";

  return (
    <div className="as" onKeyDown={(event) => { if (event.key === "Escape" && open) close(); }}>
      {open && (
        <section className="as-panel" role="dialog" aria-label="Product assistant" id="assistant-panel">
          <header className="as-head">
            <div>
              <h2>Ask about machines &amp; tests</h2>
              <p>AI assistant · English or বাংলা</p>
            </div>
            <button type="button" className="as-icon" onClick={close} aria-label="Close assistant"><X aria-hidden="true" /></button>
          </header>

          <div className="as-log" ref={log} role="log" aria-busy={busy} aria-label="Conversation" tabIndex={0}>
            {!turns.length && (
              <>
                <p>Tell me which tests you want to run and I’ll suggest machines and reagents from our catalogue.</p>
                <div className="as-suggestions">
                  {SUGGESTIONS.map((question) => (
                    <button type="button" key={question} onClick={() => ask(question)}>{question}</button>
                  ))}
                </div>
              </>
            )}
            {turns.map((turn, index) => (
              <div key={index} className={`as-turn is-${turn.role}`}>
                <span className="sr-only">{turn.role === "user" ? "You: " : "Assistant: "}</span>
                {turn.role === "user" ? <p>{turn.text}</p> : <Answer text={turn.text} onNavigate={onNavigate} />}
              </div>
            ))}
            {waiting && <p className="as-waiting" role="status">Checking the catalogue…</p>}
            {error && <p className="as-error" role="alert">{ERRORS[error]} <PhoneLink phone={company.phone} /></p>}
          </div>

          {turns.length > 0 && (
            <div className="as-handoff">
              <Link
                href="/contact?subject=Quote%20request%3A%20website%20assistant"
                onClick={() => { saveContactDraft(summary); onNavigate(); }}
              >
                Request a quote
              </Link>
              <a
                href={`https://wa.me/${intlPhone(company.whatsapp).slice(1)}?text=${encodeURIComponent(summary)}`}
                onClick={() => track("contact", { method: "whatsapp" })}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp us
              </a>
            </div>
          )}

          <form className="as-form" onSubmit={submit}>
            <label className="sr-only" htmlFor="assistant-input">Your question</label>
            <textarea
              id="assistant-input"
              ref={input}
              rows={2}
              maxLength={MAX_QUESTION}
              placeholder="e.g. What do I need for lipid profile?"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                // isComposing: Enter is choosing a word in a Bangla keyboard, not sending
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
              }}
            />
            {busy
              ? <button type="button" className="as-send" onClick={() => request.current?.abort()} aria-label="Stop answering"><Square aria-hidden="true" /></button>
              : <button type="submit" className="as-send" disabled={!draft.trim()} aria-label="Send question"><Send aria-hidden="true" /></button>}
          </form>
          <p className="as-note">AI can make mistakes. Confirm with our team before buying. Don’t share patient details.</p>
        </section>
      )}
      <button
        type="button"
        ref={launcher}
        className={`as-launcher${open ? " is-open" : ""}`}
        onClick={() => (open ? close() : setOpen(true))}
        aria-expanded={open}
        aria-controls={open ? "assistant-panel" : undefined}
      >
        <MessageCircle aria-hidden="true" /> Ask assistant
      </button>
    </div>
  );
}
