import "server-only";
import { randomUUID } from "node:crypto";
import { getCountries, getCountryCallingCode, parsePhoneNumberFromString } from "libphonenumber-js/min";
import { z } from "zod";
import { budgets, formSubjects, goals, templateTitles, timelines, type FormKind } from "./form-options";
import { saveSubmission } from "./form-storage";
import { questions, recommendation } from "./product-compass";

const text = (max: number) => z.string().trim().min(1).max(max);
const email = text(254).pipe(z.email({ pattern: z.regexes.html5Email }));
const contact = { firstname: text(100), lastname: text(100), email };
const quizAnswers = Object.fromEntries(questions.map(({ question, choices }) => [
  question, z.enum(choices.map(([answer]) => answer)).or(z.literal("")).optional(),
]));

const forms = {
  booking: z.strictObject({
    "First Name": text(100), "Last Name": text(100), email: email.refine((value) => /@[^@\s]+\.[^@\s]+$/.test(value)),
    "Company Name": text(200), "Phone Number": text(40), "Phone country code": z.enum(getCountries()),
    "Your budget": z.enum(budgets), "I need this by": z.enum(timelines), "I need to": z.enum(goals), "Project details": text(8000),
  }).transform((fields, ctx) => {
    const country = fields["Phone country code"];
    const phone = parsePhoneNumberFromString(fields["Phone Number"], { defaultCountry: country, extract: false });
    if (!phone?.isPossible()) {
      ctx.addIssue({ code: "custom", message: "Invalid phone number", path: ["Phone Number"] });
      return z.NEVER;
    }
    const region = phone.country ?? country;
    return { ...fields, "Phone Number": phone.number, "Phone country code": `${region} (+${getCountryCallingCode(region)})` };
  }),
  availability: z.strictObject({ email, Availability: text(1000) }),
  newsletter: z.strictObject(contact),
  template: z.strictObject({ ...contact, Template: z.enum(templateTitles), phone: text(40).regex(/\d/), "LinkedIn Profile": z.string().trim().max(500).optional() }),
  quiz: z.strictObject({ ...contact, Company: z.string().trim().max(200).optional(), ...quizAnswers }).transform((fields) => {
    const result = recommendation(fields);
    return result ? { ...fields, Recommendation: result } : fields;
  }),
  chat: z.strictObject({ Message: text(2000) }),
} satisfies Record<FormKind, z.ZodType>;

const maxBodyBytes = 128 * 1024; // Includes URL encoding for an 8,000-character project description.
const privateHeaders = { "Cache-Control": "no-store" };
class NotificationError extends Error {}

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) return Buffer.concat(chunks, length).toString("utf8");
    length += value.byteLength;
    if (length > maxBodyBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
}

export async function sendTeamNotification(recipient: string, page: URL, subject: string, fields: Record<string, string | undefined>) {
  const response = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
    method: "POST",
    // FormSubmit sits behind Cloudflare, which challenges bare Node requests
    // from data-center IPs. Browser-like headers keep notifications deliverable.
    headers: {
      Accept: "application/json",
      "Accept-Language": "en-US,en;q=0.9",
      "Content-Type": "application/json",
      Origin: page.origin,
      Referer: page.href,
      "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      "X-Requested-With": "XMLHttpRequest",
    },
    body: JSON.stringify({ ...fields, _subject: subject, _template: "table" }),
    signal: AbortSignal.timeout(15000),
  }).catch(() => null);
  const body = response ? await response.text().catch(() => "") : "";
  let result: { success?: unknown } | null = null;
  try {
    result = body ? JSON.parse(body) : null;
  } catch {
    result = null;
  }
  if (String(result?.success) !== "true") {
    // Keep the response short and free of the submitted fields.
    console.error("Team notification failed", {
      status: response?.status ?? "network",
      body: body.replace(/\s+/g, " ").slice(0, 240),
      subject,
    });
    throw new NotificationError();
  }
}

function redirectTo(location: string) {
  return new Response(null, { status: 303, headers: { ...privateHeaders, Location: location } });
}

export async function submitForm(request: Request, kind: string, recipient: string) {
  const json = request.headers.get("accept")?.includes("application/json");
  const message = (text: string, status: number) => json
    ? Response.json({ message: text }, { status, headers: privateHeaders })
    : new Response(text, { status, headers: privateHeaders });

  if (!Object.hasOwn(forms, kind)) return message("Unknown form.", 404);
  const formKind = kind as FormKind;
  const target = new URL(request.url);
  const origin = request.headers.get("origin");
  // Next may normalize the request URL to localhost or use an internal proxy address.
  const scheme = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ?? target.protocol.slice(0, -1);
  const externalOrigin = `${scheme}://${request.headers.get("host")}`;
  if (!origin || (origin !== target.origin && origin !== externalOrigin)) return message("Submit this form from this site.", 403);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/x-www-form-urlencoded") return message("Expected form fields.", 415);
  if (Number(request.headers.get("content-length")) > maxBodyBytes) return message("Submission is too large.", 413);
  const raw = await readBody(request).catch(() => undefined);
  if (raw === undefined) return message("Could not read the form.", 400);
  if (raw === null) return message("Submission is too large.", 413);
  const params = new URLSearchParams(raw);
  const input = Object.fromEntries(params);
  if (Object.keys(input).length !== params.size || Object.values(input).some((value) => value.includes("\0"))) return message("Invalid form fields.", 400);
  const parsed = forms[formKind].safeParse(input);
  if (!parsed.success) return message("Check the form fields and try again.", 400);
  const id = request.headers.get("idempotency-key") ?? randomUUID();
  if (!z.uuidv4().safeParse(id).success) return message("Invalid submission ID.", 400);

  const referer = request.headers.get("referer");
  const referringPage = referer && URL.canParse(referer) ? new URL(referer) : null;
  const sourcePath = referringPage?.origin === origin ? referringPage.pathname.slice(0, 2048) : null;
  const fields = parsed.data;
  const subject = "Template" in fields ? `Template request: ${fields.Template}` : formSubjects[formKind];
  try {
    const page = new URL(origin + (sourcePath ?? "/"));
    const result = await saveSubmission({ id, kind: formKind, fields, sourcePath }, () => sendTeamNotification(recipient, page, subject, fields));
    if (result === "conflict") return message("That submission ID was already used for different fields.", 409);
    if (result === "in-progress") return message("Your submission is saved and its email is being sent. Please try again shortly.", 409);
  } catch (error) {
    if (error instanceof NotificationError) {
      if (!json) return redirectTo("/forms/thank-you?email=unconfirmed");
      return message("Your submission is saved. Retry to send the email notification.", 502);
    }
    console.error("Could not record form submission or delivery status", { form: formKind, id });
    return message("We couldn’t confirm your submission. Please try again.", 503);
  }
  if (json) return message("Submission received.", 200);
  return redirectTo(formKind === "booking" ? "/book-a-call/thank-you" : "/forms/thank-you");
}
