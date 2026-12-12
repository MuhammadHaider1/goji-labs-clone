"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import useSplitFormPage from "@/hooks/useSplitFormPage";
import { getChatReply, type ChatReply, type ChatStudy } from "@/data/chatReplies";
import { bookingCta, contactEmail } from "@/data/gojiData";
import useFormSubmission from "@/hooks/useFormSubmission";
import styles from "./ContactWidget.module.css";

const greeting = "Hey there, got any questions for us? We're happy to help!";
const mobilePanel = "(max-width: 480px)";
type ChatMessage = ChatReply & { sender: "assistant" | "visitor" };

function CloseIcon() {
  return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m4 4 16 16M20 4 4 20" stroke="currentColor" strokeWidth="1.6" /></svg>;
}

export default function ContactWidget({ studies }: { studies: readonly ChatStudy[] }) {
  const onFormPage = useSplitFormPage();
  const panel = useRef<HTMLDialogElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const sending = useRef(false);
  const lastUndelivered = useRef<string | null>(null);
  const submission = useFormSubmission();
  const [delivery, setDelivery] = useState<"idle" | "sending" | "error">("idle");
  const [view, setView] = useState<"waiting" | "greeting" | "launcher" | "open">("waiting");
  const [expanded, setExpanded] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { sender: "assistant", text: "Hi! I’m Phil, the Goji Labs virtual assistant. Ask me about a service, a case study, or how to reach the team." },
  ]);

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
  }, [messages, view]);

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

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = message.trim();
    if (!question || sending.current) return;
    sending.current = true;
    const sent = submission.send(event.currentTarget);
    setDelivery("sending");
    if (lastUndelivered.current !== question) {
      const reply = getChatReply(question, studies);
      setMessages((previous) => [
        ...previous,
        { sender: "visitor", text: question },
        { sender: "assistant", ...reply },
      ]);
    }
    setMessage("");
    input.current?.focus({ preventScroll: true });
    if (await sent) {
      lastUndelivered.current = null;
      setDelivery("idle");
    } else {
      lastUndelivered.current = question;
      setMessage((draft) => draft || question);
      setDelivery("error");
    }
    sending.current = false;
  }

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
        <div ref={transcript} className={styles.conversation} role="log" aria-label="Chat messages" tabIndex={0}>
          {messages.map(({ sender, text, links }, index) => (
            <div className={styles.message} data-sender={sender} key={index}>
              {sender === "assistant" && <Image className={styles.portrait} src="/home/phil.webp" width={32} height={32} alt="" unoptimized />}
              <div className={styles.bubble}>
                <p><span className="sr-only">{sender === "assistant" ? "Phil: " : "You: "}</span>{text}</p>
                {links && <ul>{links.map(({ href, label }) => (
                  <li key={href}><Link href={href} prefetch={false} onNavigate={() => panel.current?.close()}>{label}</Link></li>
                ))}</ul>}
              </div>
            </div>
          ))}
        </div>
        <form className={styles.composer} action="/api/forms/chat" method="post" onSubmit={sendMessage} aria-label="Chat message" aria-describedby="chat-delivery" aria-busy={delivery === "sending"}>
          <input ref={input} name="Message" aria-label="Your message" placeholder="Ask about Goji Labs…" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2000} required />
          <button type="submit" disabled={!message.trim() || delivery === "sending"} aria-label="Send message" title="Send message">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m20 3-5 17-4-7-8-4 17-6Zm-9 10 5-6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
          </button>
        </form>
        {delivery === "error" && <p className={styles.delivery} role="alert">{submission.error}</p>}
        <p id="chat-delivery" className={styles.delivery}>We save your messages and email them to <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. <Link href={bookingCta.href} onNavigate={() => panel.current?.close()}>Book a Call</Link></p>
      </dialog>
    </aside>
  );
}
