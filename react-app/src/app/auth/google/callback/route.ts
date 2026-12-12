import crypto from "crypto";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

interface StoredOAuthState {
  state: string;
  rawNonce: string;
  next?: string;
  exp: number;
}

function getOAuthCookieName(isHttps: boolean): string {
  return isHttps ? "__Host-saynote_google_oauth" : "saynote_google_oauth";
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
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

function verifySignedOAuthPayload(
  token: string,
  signingKey: Buffer
): StoredOAuthState | null {
  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0 || dotIdx !== token.lastIndexOf(".")) return null;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  const expectedSigB64 = crypto
    .createHmac("sha256", signingKey)
    .update(payloadB64)
    .digest("base64url");

  if (!safeEqualStrings(sigB64, expectedSigB64)) return null;

  try {
    const json = Buffer.from(payloadB64, "base64url").toString("utf8");
    const parsed = JSON.parse(json) as StoredOAuthState;
    if (
      !parsed ||
      typeof parsed.state !== "string" ||
      typeof parsed.rawNonce !== "string" ||
      typeof parsed.exp !== "number" ||
      Date.now() > parsed.exp
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeInternalPath(raw: string | undefined | null): string {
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
  const cookieName = getOAuthCookieName(isHttps);

  const clearStateCookie = (res: NextResponse) => {
    res.cookies.set(cookieName, "", {
      httpOnly: true,
      secure: isHttps,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  };

  const failRedirect = () => {
    const res = NextResponse.redirect(`${baseOrigin}/login?error=oauth_failed`);
    clearStateCookie(res);
    return res;
  };

  const clientId =
    process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!clientId || !clientSecret || !supabaseUrl || !supabaseKey) {
    return failRedirect();
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const returnedState = searchParams.get("state");
  const oauthError = searchParams.get("error");

  if (oauthError || !code || !returnedState) {
    return failRedirect();
  }

  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(cookieName)?.value;
  if (!rawCookie) {
    return failRedirect();
  }

  const signingKey = deriveOAuthStateKey(clientSecret);
  const stored = verifySignedOAuthPayload(rawCookie, signingKey);
  if (!stored || !safeEqualStrings(returnedState, stored.state)) {
    return failRedirect();
  }

  const redirectUri = `${baseOrigin}/auth/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }).toString(),
      cache: "no-store",
    });

    if (!tokenRes.ok) {
      return failRedirect();
    }

    const tokenJson = (await tokenRes.json()) as { id_token?: string };
    if (!tokenJson.id_token) {
      return failRedirect();
    }

    const pendingCookies: Array<{
      name: string;
      value: string;
      options: CookieOptions;
    }> = [];

    const supabase = createServerClient(supabaseUrl, supabaseKey, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            pendingCookies.push({ name, value, options });
          });
        },
      },
    });

    const { error: signInError } = await supabase.auth.signInWithIdToken({
      provider: "google",
      token: tokenJson.id_token,
      nonce: stored.rawNonce,
    });

    if (signInError) {
      return failRedirect();
    }

    const cleanNext = sanitizeInternalPath(stored.next);
    let targetPath = cleanNext || "/home";
    if (!cleanNext) {
      const { data: isAdmin } = await supabase.rpc("check_is_admin");
      if (isAdmin === true) {
        targetPath = "/dashboard";
      }
    }

    const successRes = NextResponse.redirect(`${baseOrigin}${targetPath}`);
    pendingCookies.forEach(({ name, value, options }) => {
      successRes.cookies.set(name, value, options);
    });
    clearStateCookie(successRes);
    return successRes;
  } catch {
    return failRedirect();
  }
}
