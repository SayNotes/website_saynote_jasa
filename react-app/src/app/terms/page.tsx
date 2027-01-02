import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan Layanan",
  description:
    "Syarat dan Ketentuan pemesanan jasa joki game di SAYNOTE JOKI (saynotejasa.my.id).",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsOfServicePage() {
  return (
    <main className="min-h-screen bg-page text-zinc-200 py-16 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-2 border-b border-zinc-800 pb-5">
          <p className="text-xs uppercase tracking-wider text-zinc-500 font-poppins-semi">
            SAYNOTE JOKI · saynotejasa.my.id
          </p>
          <h1 className="text-2xl sm:text-3xl font-poppins-semi text-fg tracking-tight">
            Syarat &amp; Ketentuan Layanan
          </h1>
          <p className="text-xs text-zinc-500">
            Terakhir diperbarui: 28 November 2026
          </p>
        </div>

        <section className="space-y-4 text-sm text-zinc-300 leading-relaxed">
          <p>
            Dengan melakukan pemesanan layanan di <strong>SAYNOTE JOKI</strong>{" "}
            (<code>saynotejasa.my.id</code>), Anda menyetujui ketentuan layanan
            berikut:
          </p>

          <ol className="list-decimal pl-5 space-y-3">
            <li>
              Setelah membuat Kode Invoice melalui website dan menyelesaikan
              pembayaran QRIS, pelanggan mengoordinasikan detail akun game serta
              jadwal jam bermain langsung melalui WhatsApp resmi Admin.
            </li>
            <li>
              Seluruh layanan dikerjakan <strong>100% manual</strong> tanpa
              program ilegal, cheat, maupun script pihak ketiga.
            </li>
            <li>
              Selama status pesanan <strong>Dikerjakan</strong>, pemilik akun
              dimohon memberi kabar kepada Admin terlebih dahulu apabila ingin
              login mendadak agar sesi pengerjaan tidak bertabrakan.
            </li>
            <li>
              Penjoki dilarang mengubah bind akun atau menggunakan mata uang
              gacha (Astrite, Primogem, Stellar Jade, Oroberyl) serta item
              langka tanpa izin dari pemilik akun.
            </li>
            <li>
              Setelah status pesanan <strong>Selesai</strong>, pelanggan dapat
              memeriksa dokumentasi bukti pengerjaan di halaman Cek Order dan
              disarankan memperbarui kata sandi akun game bila diperlukan.
            </li>
          </ol>
        </section>

        <div className="pt-4 border-t border-zinc-800 flex items-center gap-3">
          <Link href="/home" className="ui-btn-secondary h-10 px-4 text-sm">
            Kembali ke Beranda
          </Link>
          <Link
            href="/privacy"
            className="text-xs text-zinc-400 hover:text-fg"
          >
            Lihat Kebijakan Privasi
          </Link>
        </div>
      </div>
    </main>
  );
}
