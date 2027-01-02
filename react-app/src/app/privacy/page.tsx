import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description:
    "Kebijakan Privasi & Keamanan Data Pengguna layanan SAYNOTE JOKI (saynotejasa.my.id).",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-page text-zinc-200 py-16 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-2 border-b border-zinc-800 pb-5">
          <p className="text-xs uppercase tracking-wider text-zinc-500 font-poppins-semi">
            SAYNOTE JOKI · saynotejasa.my.id
          </p>
          <h1 className="text-2xl sm:text-3xl font-poppins-semi text-fg tracking-tight">
            Kebijakan Privasi &amp; Keamanan
          </h1>
          <p className="text-xs text-zinc-500">
            Terakhir diperbarui: 28 November 2026
          </p>
        </div>

        <section className="space-y-4 text-sm text-zinc-300 leading-relaxed">
          <p>
            <strong>SAYNOTE JOKI</strong> (<code>saynotejasa.my.id</code>)
            menghormati dan melindungi privasi seluruh pengguna layanan kami.
            Halaman ini menjelaskan informasi apa yang kami kumpulkan dan
            bagaimana informasi tersebut digunakan.
          </p>

          <div className="space-y-1.5">
            <h2 className="text-base font-poppins-semi text-fg">
              1. Data Login Google (Google OAuth)
            </h2>
            <p>
              Saat Anda memilih masuk menggunakan akun Google di SAYNOTE JOKI,
              kami hanya membaca informasi profil dasar yang diizinkan Google:
              <strong> nama tampilan, alamat email, dan foto profil</strong>.
              Data ini semata-mata digunakan untuk mengidentifikasi akun
              pelanggan Anda, menyimpan riwayat Kode Invoice pesanan, dan
              mengaktifkan klaim kupon diskon member.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-base font-poppins-semi text-fg">
              2. Keamanan Akun Game
            </h2>
            <p>
              Website SAYNOTE JOKI <strong>tidak pernah</strong> meminta maupun
              menyimpan password akun game, kode OTP, atau kredensial HoYoverse
              / Kuro Games / Gryphline Anda di dalam formulir website maupun
              penyimpanan browser. Koordinasi pengerjaan pesanan dilakukan
              secara terpisah melalui WhatsApp resmi Admin setelah Kode Invoice
              terbuat.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-base font-poppins-semi text-fg">
              3. Perlindungan &amp; Penggunaan Data
            </h2>
            <p>
              Kami tidak pernah menjual, menyewakan, atau membagikan alamat
              email maupun nomor WhatsApp pelanggan kepada pihak ketiga mana
              pun. Pada halaman Live Pembelian publik, nama pemesan dan Kode
              Invoice disamarkan secara otomatis demi menjaga privasi pelanggan.
            </p>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-base font-poppins-semi text-fg">
              4. Kontak Layanan
            </h2>
            <p>
              Jika Anda memiliki pertanyaan terkait kebijakan privasi atau ingin
              mengajukan penghapusan data akun, hubungi kami melalui email{" "}
              <a
                href="mailto:saynote.joki@gmail.com"
                className="text-zinc-100 underline underline-offset-4 hover:text-fg"
              >
                saynote.joki@gmail.com
              </a>
              .
            </p>
          </div>
        </section>

        <div className="pt-4 border-t border-zinc-800 flex items-center gap-3">
          <Link href="/home" className="ui-btn-secondary h-10 px-4 text-sm">
            Kembali ke Beranda
          </Link>
          <Link href="/terms" className="text-xs text-zinc-400 hover:text-fg">
            Lihat Syarat &amp; Ketentuan
          </Link>
        </div>
      </div>
    </main>
  );
}
