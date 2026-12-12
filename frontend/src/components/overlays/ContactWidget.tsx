"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import useSplitFormPage from "@/hooks/useSplitFormPage";
import { getChatReply, type ChatReply, type ChatStudy } from "@/data/chatReplies";
import { bookingCta, contactEmail } from "@/data/gojiData";
import { initialFollowUps } from "@/lib/chat/types";
import styles from "./ContactWidget.module.css";

const greeting = "Hey there, got any questions for us? We're happy to help!";
const mobilePanel = "(max-width: 480px)";

type ChatMessage = ChatReply & {
  id: string;
  sender: "assistant" | "visitor";
  pending?: boolean;
  stopped?: boolean;
  followUps?: readonly string[];
  handoff?: boolean;
};

type HandoffState = { status: "sending" | "sent" | "error"; email: string; error?: string };

function CloseIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 4 16 16M20 4 4 20" stroke="currentColor" strokeWidth="1.6" /></svg>;
}

function newId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
}

const intro: ChatMessage = {
  id: "intro",
  sender: "assistant",
  text: "Hi! I’m Phil, the Goji Labs virtual assistant. Ask me about a service, a case study, or how to start a project.",
  followUps: initialFollowUps,
};

export default function ContactWidget({ studies }: { studies: readonly ChatStudy[] }) {
  const onFormPage = useSplitFormPage();
  const panel = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const controller = useRef<AbortController | null>(null);
  const [view, setView] = useState<"waiting" | "greeting" | "launcher" | "open">("waiting");
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([intro]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [handoffs, setHandoffs] = useState<Record<string, HandoffState>>({});
  const [handoffEmail, setHandoffEmail] = useState("");

  useEffect(() => {
    if (view === "waiting") {
      const timer = window.setTimeout(() => setView("greeting"), 2500);
      return () => window.clearTimeout(timer);
    }
    if (view === "open") {
      const breakpoint = window.matchMedia(mobilePanel);
      const closePanel = () => panel.current?.close();
      breakpoint.addEventListener("change", closePanel);
      return () => breakpoint.removeEventListener("change", closePanel);
    }
  }, [view]);

  useEffect(() => {
    const log = transcript.current;
    if (view === "open" && log) log.scrollTop = log.scrollHeight;
  }, [messages, view, handoffs]);

  useEffect(() => {
    if (onFormPage) panel.current?.close();
  }, [onFormPage]);

  function openPanel() {
    const dialog = panel.current;
    if (!dialog || dialog.open) return;
    if (window.matchMedia(mobilePanel).matches) {
      dialog.showModal();
    } else {
      dialog.show();
      input.current?.focus({ preventScroll: true });
    }
    setView("open");
  }

  function collapse() {
    setView("launcher");
    setExpanded(false);
    launcher.current?.focus({ preventScroll: true });
  }

  function historyFrom(source: ChatMessage[]) {
    return source
      .filter((entry) => !entry.pending)
      .slice(-18)
      .map(({ sender, text }) => ({ role: sender === "visitor" ? ("user" as const) : ("assistant" as const), content: text }));
  }

  async function ask(question: string, source: ChatMessage[] = messages) {
    const text = question.trim();
    if (!text || busy) return;
    const replyId = newId();
    const nextController = new AbortController();
    controller.current = nextController;
    setBusy(true);
    setStatus("");
    setMessage("");
    setMessages((previous) => [
      ...previous,
      { id: newId(), sender: "visitor", text },
      { id: replyId, sender: "assistant", text: "", pending: true },
    ]);
    input.current?.focus({ preventScroll: true });

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...historyFrom(source), { role: "user", content: text }] }),
        signal: nextController.signal,
      });
      if (!response.ok) throw new Error("Chat request failed");
      const data = (await response.json()) as { reply?: ChatReply };
      if (!data.reply || typeof data.reply.text !== "string" || !data.reply.text.trim()) throw new Error("Empty chat reply");
      const reply = data.reply;
      setMessages((previous) => previous.map((entry) => entry.id === replyId
        ? { ...entry, ...reply, pending: false, stopped: false }
        : entry));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        setMessages((previous) => previous.map((entry) => entry.id === replyId
          ? { ...entry, text: "Stopped. Ask again whenever you’re ready.", pending: false, stopped: true }
          : entry));
      } else {
        // The site's own reply rules keep Phil useful if the live assistant fails.
        const fallback = getChatReply(text, studies);
        setMessages((previous) => previous.map((entry) => entry.id === replyId
          ? { ...entry, ...fallback, pending: false }
          : entry));
        setStatus("Live chat is unavailable, so this answer came from the site’s quick index.");
      }
    } finally {
      controller.current = null;
      setBusy(false);
    }
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(message);
  }

  function stop() {
    controller.current?.abort();
  }

  function retry() {
    const lastVisitor = messages.findLastIndex((entry) => entry.sender === "visitor");
    if (lastVisitor < 0) return;
    const question = messages[lastVisitor].text;
    const trimmed = messages.slice(0, lastVisitor);
    setMessages(trimmed);
    setStatus("");
    void ask(question, trimmed);
  }

  async function sendHandoff(event: FormEvent<HTMLFormElement>, messageId: string) {
    event.preventDefault();
    const email = handoffEmail.trim();
    if (!email || handoffs[messageId]?.status === "sending") return;
    const transcriptMessages = messages.filter((entry) => !entry.pending && entry.id !== "intro");
    setHandoffs((previous) => ({ ...previous, [messageId]: { status: "sending", email } }));
    try {
      const response = await fetch("/api/chat/handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          messages: transcriptMessages.map(({ sender, text }) => ({
            role: sender === "visitor" ? "user" : "assistant",
            content: text,
          })),
        }),
      });
      const data = (await response.json().catch(() => null)) as { message?: string } | null;
      if (!response.ok) throw new Error(data?.message || "Handoff failed");
      setHandoffEmail("");
      setHandoffs((previous) => ({ ...previous, [messageId]: { status: "sent", email } }));
    } catch (error) {
      setHandoffs((previous) => ({
        ...previous,
        [messageId]: {
          status: "error",
          email,
          error: error instanceof Error ? error.message : `Please email ${contactEmail} directly.`,
        },
      }));
    }
  }

  const lastAssistant = [...messages].reverse().find((entry) => entry.sender === "assistant" && !entry.pending);
  const suggestions = busy ? [] : (lastAssistant?.followUps ?? []);

  return (
    <aside className={styles.widget} aria-label="Contact Goji Labs" hidden={onFormPage}>
      {view === "greeting" && (
        <div className={styles.greeting}>
          <Image className={styles.portrait} src="/home/phil.webp" alt="" width={40} height={40} unoptimized />
          <button className={styles.prompt} type="button" onClick={openPanel}>
            {greeting}<span>Chat with Phil</span>
          </button>
          <button className={styles.dismiss} type="button" aria-label="Dismiss greeting" onClick={collapse}><CloseIcon /></button>
        </div>
      )}
      <button ref={launcher} className={styles.launcher} type="button" aria-label={view === "open" ? "Close contact panel" : "Open contact panel"}
        aria-haspopup="dialog" aria-expanded={view === "open"} aria-controls="contact-panel" onClick={() => view === "open" ? panel.current?.close() : openPanel()}>
        {view === "open" ? <CloseIcon /> : (
          <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M5 7h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-6 5V9a2 2 0 0 1 2-2Zm4-4h17a2 2 0 0 1 2 2v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
      <dialog ref={panel} id="contact-panel" className={styles.panel} aria-labelledby="contact-name" data-expanded={expanded || undefined}
        onClose={collapse} onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); panel.current?.close(); } }}>
        <div className={styles.header}>
          <Image className={styles.portrait} src="/home/phil.webp" width={36} height={36} alt="" unoptimized />
          <div><strong id="contact-name">Phil</strong><span>Goji Labs virtual assistant</span></div>
          <button className={styles.expand} type="button" aria-label={expanded ? "Restore panel size" : "Expand contact panel"} aria-pressed={expanded} onClick={() => setExpanded(!expanded)}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14 3h7v7m0-7-8 8M3 14v7h7m-7 0 8-8" stroke="currentColor" strokeWidth="1.7" /></svg>
          </button>
          <button type="button" aria-label="Close conversation" onClick={() => panel.current?.close()}><CloseIcon /></button>
        </div>
        <div ref={transcript} className={styles.conversation} role="log" aria-label="Chat messages" aria-live="polite" aria-busy={busy} tabIndex={0}>
          {messages.map(({ id, sender, text, links, pending, stopped, handoff }) => {
            const handoffState = handoffs[id];
            return (
              <div className={styles.message} data-sender={sender} key={id}>
                {sender === "assistant" && <Image className={styles.portrait} src="/home/phil.webp" width={32} height={32} alt="" unoptimized />}
                <div className={styles.bubble}>
                  {pending ? (
                    <p className={styles.typing} aria-label="Phil is typing"><span /><span /><span /></p>
                  ) : (
                    <p><span className="sr-only">{sender === "assistant" ? "Phil: " : "You: "}</span>{text}</p>
                  )}
                  {links && links.length > 0 && (
                    <ul>
                      {links.map(({ href, label }) => (
                        <li key={`${id}-${href}`}>
                          {href.startsWith("mailto:") ? (
                            <a href={href}>{label}</a>
                          ) : (
                            <Link href={href} prefetch={false} onNavigate={() => panel.current?.close()}>{label}</Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  {handoff && handoffState?.status !== "sent" && (
                    <form className={styles.handoff} onSubmit={(event) => void sendHandoff(event, id)}>
                      <label htmlFor={`handoff-${id}`}>Email for a reply</label>
                      <div>
                        <input
                          id={`handoff-${id}`}
                          type="email"
                          name="email"
                          autoComplete="email"
                          placeholder="you@company.com"
                          value={handoffEmail}
                          onChange={(event) => setHandoffEmail(event.target.value)}
                          maxLength={254}
                          required
                        />
                        <button type="submit" disabled={handoffState?.status === "sending"}>
                          {handoffState?.status === "sending" ? "Sending…" : "Send"}
                        </button>
                      </div>
                      {handoffState?.status === "error" && <p role="alert">{handoffState.error}</p>}
                      <p>Only sent when you choose to send it. <Link href="/privacy-and-terms" onNavigate={() => panel.current?.close()}>Privacy</Link></p>
                    </form>
                  )}
                  {handoffState?.status === "sent" && (
                    <p className={styles.handoffDone} role="status">Sent. The team will reply to {handoffState.email}.</p>
                  )}
                  {stopped ? (
                    <ul>
                      <li><button type="button" className={styles.inlineAction} onClick={retry}>Try again</button></li>
                      <li><button type="button" className={styles.inlineAction} onClick={() => void ask("Talk to a person")}>Talk to a person</button></li>
                    </ul>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        {suggestions.length > 0 && (
          <div className={styles.suggestions} aria-label="Suggested questions">
            {suggestions.slice(0, 4).map((text) => (
              <button type="button" key={text} disabled={busy} onClick={() => void ask(text)}>{text}</button>
            ))}
          </div>
        )}
        <form className={styles.composer} onSubmit={sendMessage} aria-label="Chat message" aria-describedby="chat-delivery">
          <input ref={input} name="Message" aria-label="Your message" placeholder="Ask about Goji Labs…" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2000} required />
          {busy ? (
            <button type="button" onClick={stop} aria-label="Stop response" title="Stop response">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" /></svg>
            </button>
          ) : (
            <button type="submit" disabled={!message.trim()} aria-label="Send message" title="Send message">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m20 3-5 17-4-7-8-4 17-6Zm-9 10 5-6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
            </button>
          )}
        </form>
        {status && <p className={styles.delivery} role="status">{status}</p>}
        <p id="chat-delivery" className={styles.delivery}>
          Answers come from this site. Messages are emailed only when you ask for the team. <Link href="/privacy-and-terms" onNavigate={() => panel.current?.close()}>Privacy</Link> · <Link href={bookingCta.href} onNavigate={() => panel.current?.close()}>Book a Call</Link>
        </p>
      </dialog>
    </aside>
  );
}
