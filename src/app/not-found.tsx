import Link from "next/link";
import Halaman from "@/components/halaman";

export default function NotFound() {
  return (
    <Halaman>
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="text-3xl">Halaman ini tidak ada</h1>
        <p className="mt-3 text-ink-600">Mungkin linknya salah ketik, atau kode pesanannya kurang lengkap.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3"><Link href="/" className="btn-primary">Ke halaman depan</Link><Link href="/pesanan" className="btn-ghost">Cek pesanan</Link></div>
      </div>
    </Halaman>
  );
}
