import { NextResponse } from "next/server";
import { authConfig, authServer } from "@goji/backend/auth";

const settings = authConfig();
export default settings?.googleEnabled ? authServer(settings).middleware() : () => NextResponse.next();

export const config = {
  matcher: [{ source: "/api/auth/google/callback", has: [{ type: "query", key: "neon_auth_session_verifier" }] }],
};
