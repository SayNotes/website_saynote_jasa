import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  let next = searchParams.get("next") ?? "";
  if (next && (!next.startsWith("/") || next.startsWith("//"))) {
    next = "";
  }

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
