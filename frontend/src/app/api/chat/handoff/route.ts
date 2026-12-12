import { requestHandoff } from "@goji/backend/chat";
import { requestIp, visitorHash } from "@goji/backend/chat-storage";
import { contactEmail } from "@/data/gojiData";
import { errorMessage, privateHeaders, sameOrigin } from "@/lib/chat/http";
import { transcriptFrom } from "@/lib/chat/reply";
import { parseMessages } from "@/lib/chat/validate";

const emailPattern = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  if (!sameOrigin(request)) return errorMessage("Send this message from the Goji Labs site.", 403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return errorMessage("Expected JSON.", 415);
  if (Number(request.headers.get("content-length")) > 96 * 1024) return errorMessage("That conversation is too long.", 413);

  const body = (await request.json().catch(() => null)) as { email?: unknown; messages?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  if (email.length > 254 || !emailPattern.test(email)) return errorMessage("Enter a valid email address so the team can reply.", 400);

  const messages = parseMessages(body?.messages, { requireUser: false });
  if (!messages) return errorMessage("Send a message before asking for the team.", 400);

  const lastVisitorMessage = [...messages].reverse().find((turn) => turn.role === "user");
  const origin = request.headers.get("origin") ?? new URL(request.url).origin;
  const result = await requestHandoff({
    email,
    message: lastVisitorMessage?.content ?? "Chat handoff",
    transcript: transcriptFrom(messages),
    origin,
    ipHash: visitorHash(requestIp(request.headers)),
    recipient: contactEmail,
  });

  if (result.status === "limited") {
    return Response.json(
      { message: `Too many requests. Please email ${contactEmail} directly.` },
      { status: 429, headers: { ...privateHeaders, "Retry-After": String(result.retryAfter) } },
    );
  }
  if (result.status === "failed") {
    return errorMessage(`I couldn't send that right now. Please email ${contactEmail} directly.`, 502);
  }
  return Response.json(
    { message: `Thanks — the team has this conversation and will reply to ${email}.` },
    { headers: privateHeaders },
  );
}
