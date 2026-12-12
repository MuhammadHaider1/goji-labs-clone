import { submitForm } from "@goji/backend/forms";
import { contactEmail } from "@/data/gojiData";

export async function POST(request: Request, context: RouteContext<"/api/forms/[kind]">) {
  return submitForm(request, (await context.params).kind, contactEmail);
}
