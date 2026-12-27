/* eslint-disable @next/next/no-img-element */
export default function Logo({ nama, gambar, putih, className = "h-11" }: { nama: string; gambar?: string; putih?: boolean; className?: string }) {
  return <img src={gambar || (putih ? "/logo/logo-putih.svg" : "/logo/logo-warna.svg")} alt={nama} className={`${className} w-auto`} />;
}
