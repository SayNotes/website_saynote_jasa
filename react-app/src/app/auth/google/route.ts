import crypto from "crypto";
import { NextResponse } from "next/server";

function getOAuthCookieName(isHttps: boolean): string {
  return isHttps ? "__Host-saynote_google_oauth" : "saynote_google_oauth";
}

function deriveOAuthStateKey(clientSecret: string): Buffer {
  const dedicatedSecret = process.env.OAUTH_STATE_SECRET?.trim();
  const baseKey =
    dedicatedSecret && dedicatedSecret.length >= 32
      ? dedicatedSecret
      : clientSecret;
  return crypto
    .createHmac("sha256", baseKey)
    .update("saynote:google-oauth-state:v1")
    .digest();
}

function signOAuthPayload(payloadJson: string, signingKey: Buffer): string {
  const payloadB64 = Buffer.from(payloadJson, "utf8").toString("base64url");
  const sigB64 = crypto
    .createHmac("sha256", signingKey)
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${sigB64}`;
}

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
  const isHttps = baseOrigin.startsWith("https://");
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
  const exp = Date.now() + 10 * 60 * 1000;

  const signingKey = deriveOAuthStateKey(clientSecret);
  const signedCookieValue = signOAuthPayload(
    JSON.stringify({ state, rawNonce, next, exp }),
    signingKey
  );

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
  response.cookies.set(getOAuthCookieName(isHttps), signedCookieValue, {
    httpOnly: true,
    secure: isHttps,
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}
