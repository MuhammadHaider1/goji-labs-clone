import { checkQuota, requestIp, visitorHash } from "@goji/backend/chat-storage";
import { errorMessage, privateHeaders, sameOrigin } from "@/lib/chat/http";
import { aiConfig, generateAiAnswer } from "@/lib/chat/provider";
import { assistantContext, isDeterministicQuestion, siteAnswer } from "@/lib/chat/reply";
import { parseMessages } from "@/lib/chat/validate";
import type { ChatAnswer } from "@/lib/chat/types";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return errorMessage("Send this message from the Goji Labs site.", 403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return errorMessage("Expected JSON.", 415);
  if (Number(request.headers.get("content-length")) > 64 * 1024) return errorMessage("That message is too long.", 413);

  const body = await request.json().catch(() => null);
  const messages = parseMessages((body as { messages?: unknown } | null)?.messages);
  if (!messages) return errorMessage("Send a message to Phil and try again.", 400);

  const question = messages[messages.length - 1].content;
  const deterministic = siteAnswer(question);

  // AI is optional. Without a key, or when a visitor hits the free-tier cap,
  // Phil still answers from the site's published content. An answer quoted from
  // Goji's own FAQ, service, case-study or page copy skips the model; a thin
  // blog excerpt does not, so open-ended questions still get a real answer.
  const authoritative = deterministic.docKind ? deterministic.docKind !== "blog" : false;
  if (!deterministic.handoff && !authoritative && !isDeterministicQuestion(question) && aiConfig()) {
    const quota = await checkQuota(visitorHash(requestIp(request.headers)), "ai");
    if (quota.allowed) {
      const grounding = assistantContext(question);
      const text = await generateAiAnswer({
        question,
        history: messages.slice(0, -1),
        context: grounding.context,
      });
      if (text) {
        const reply: ChatAnswer = {
          text,
          links: grounding.links,
          followUps: grounding.followUps,
          source: "ai",
        };
        return Response.json({ reply }, { headers: privateHeaders });
      }
    }
  }

  return Response.json({ reply: deterministic }, { headers: privateHeaders });
}
