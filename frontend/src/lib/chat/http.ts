export const privateHeaders = { "Cache-Control": "no-store" };

export function sameOrigin(request: Request) {
  const target = new URL(request.url);
  const origin = request.headers.get("origin");
  const scheme = request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ?? target.protocol.slice(0, -1);
  const externalOrigin = `${scheme}://${request.headers.get("host")}`;
  return Boolean(origin) && (origin === target.origin || origin === externalOrigin);
}

export function errorMessage(text: string, status: number) {
  return Response.json({ message: text }, { status, headers: privateHeaders });
}
