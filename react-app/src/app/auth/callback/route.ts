import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function sanitizeInternalPath(raw: string | null): string {
  if (!raw) return "";
  const trimmed = raw.trim();
  // Reject protocol-relative (//), backslash-normalized (/\), control chars, or non-root paths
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

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = sanitizeInternalPath(searchParams.get("next"));

  if (code) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) {
        let targetPath = next || "/home";
        if (!next) {
          const { data: isAdmin } = await supabase.rpc("check_is_admin");
          if (isAdmin === true) {
            targetPath = "/dashboard";
          }
        }

        const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(
          /\/+$/,
          ""
        );
        const safeBaseOrigin =
          process.env.NODE_ENV === "development" || !configuredSiteUrl
            ? origin
            : configuredSiteUrl;

        return NextResponse.redirect(`${safeBaseOrigin}${targetPath}`);
      }
    }
  }

  return NextResponse.redirect(`${origin}/login?error=oauth_failed`);
}
