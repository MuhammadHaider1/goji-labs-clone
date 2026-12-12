import "server-only";
import { randomUUID } from "node:crypto";
import { checkQuota } from "./chat-storage";
import { saveSubmission } from "./form-storage";
import { sendTeamNotification } from "./forms";

export type HandoffResult =
  | { status: "sent" }
  | { status: "limited"; retryAfter: number }
  | { status: "failed" };

/** Saves and emails a chat transcript only after the visitor asks for a person. */
export async function requestHandoff({
  email,
  message,
  transcript,
  origin,
  ipHash,
  recipient,
}: {
  email: string;
  message: string;
  transcript: string;
  origin: string;
  ipHash: string;
  recipient: string;
}): Promise<HandoffResult> {
  const quota = await checkQuota(ipHash, "handoff");
  if (!quota.allowed) return { status: "limited", retryAfter: quota.retryAfter ?? 3600 };

  const id = randomUUID();
  const fields = {
    Message: message.slice(0, 2000),
    email,
    Transcript: transcript.slice(-12000),
  };

  try {
    const result = await saveSubmission(
      { id, kind: "chat", fields, sourcePath: "/chat" },
      () => sendTeamNotification(recipient, new URL("/", origin), `Chat handoff: ${email}`, fields),
    );
    if (result === "conflict") return { status: "failed" };
    return { status: "sent" };
  } catch {
    console.error("Chat handoff could not be saved or emailed", { id });
    return { status: "failed" };
  }
}
