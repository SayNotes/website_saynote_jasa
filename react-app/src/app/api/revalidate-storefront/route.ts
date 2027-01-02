import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Dipanggil dashboard setelah admin menyimpan layanan, banner, atau
 * pengaturan toko. Membuang cache halaman toko (tag "storefront" & layout)
 * supaya perubahan langsung terlihat tanpa menunggu jadwal revalidate.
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
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
