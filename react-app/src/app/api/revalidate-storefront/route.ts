import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Dipanggil dashboard setelah admin menyimpan layanan, banner, atau
 * pengaturan toko. Membuang cache halaman toko (tag "storefront") supaya
 * perubahan langsung terlihat tanpa menunggu 60 detik.
 * Hanya admin yang boleh memakainya.
 */
export async function POST() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const { data: isAdmin, error } = await supabase.rpc("check_is_admin");
  if (error || isAdmin !== true) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  revalidateTag("storefront");
  return NextResponse.json({ ok: true });
}
