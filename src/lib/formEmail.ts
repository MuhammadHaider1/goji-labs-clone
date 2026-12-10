import { contactEmail } from "@/data/gojiData";

const provider = "https://formsubmit.co";
export const emailFormAction = `${provider}/${contactEmail}`;

export async function sendFormEmail(data: FormData) {
  const response = await fetch(`${provider}/ajax/${contactEmail}`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(data)),
    signal: AbortSignal.timeout(30000),
  });
  const result = await response.json();
  if (!response.ok || String(result?.success) !== "true") throw new Error("Submission not confirmed");
}
