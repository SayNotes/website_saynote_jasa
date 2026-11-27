import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const OAUTH_STATE_COOKIE = "saynote_google_oauth_state";

interface StoredOAuthState {
  state: string;
  rawNonce: string;
  next?: string;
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

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(request: Request) {
  const baseOrigin = resolveBaseOrigin(request.url);
  const failRedirect = () => {
    const res = NextResponse.redirect(`${baseOrigin}/login?error=oauth_failed`);
    res.cookies.delete({ name: OAUTH_STATE_COOKIE, path: "/auth/google" });
    return res;
  };

  const clientId =
    process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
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
  const rawCookie = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  if (!rawCookie) {
    return failRedirect();
  }

  let stored: StoredOAuthState;
  try {
    stored = JSON.parse(rawCookie) as StoredOAuthState;
  } catch {
    return failRedirect();
  }

  if (
    !stored?.state ||
    !stored?.rawNonce ||
    !safeEqualStrings(returnedState, stored.state)
  ) {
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

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return failRedirect();
    }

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
    successRes.cookies.delete({
      name: OAUTH_STATE_COOKIE,
      path: "/auth/google",
    });
    return successRes;
  } catch {
    return failRedirect();
  }
}
