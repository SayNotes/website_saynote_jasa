import crypto from "crypto";
import { NextResponse } from "next/server";

const OAUTH_STATE_COOKIE = "saynote_google_oauth_state";

function sanitizeInternalPath(raw: string | null): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\r\n\t]/.test(trimmed)
  ) {
    return "";
  }
  try {
    const base = "https://internal.local";
    const parsed = new URL(trimmed, base);
    if (parsed.origin !== base) return "";
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return "";
  }
}

function resolveBaseOrigin(requestUrl: string): string {
  const { origin } = new URL(requestUrl);
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(
    /\/+$/,
    ""
  );
  if (process.env.NODE_ENV === "development" || !configuredSiteUrl) {
    return origin;
  }
  return configuredSiteUrl;
}

export async function GET(request: Request) {
  const baseOrigin = resolveBaseOrigin(request.url);
  const clientId =
    process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(`${baseOrigin}/login?error=oauth_failed`);
  }

  const { searchParams } = new URL(request.url);
  const next = sanitizeInternalPath(searchParams.get("next"));

  const state = crypto.randomBytes(24).toString("hex");
  const rawNonce = crypto.randomBytes(24).toString("hex");
  const hashedNonce = crypto
    .createHash("sha256")
    .update(rawNonce)
    .digest("hex");

  const redirectUri = `${baseOrigin}/auth/google/callback`;

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("nonce", hashedNonce);
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(googleAuthUrl.toString());
  response.cookies.set(
    OAUTH_STATE_COOKIE,
    JSON.stringify({ state, rawNonce, next }),
    {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/auth/google",
      maxAge: 600,
    }
  );

  return response;
}
