"use client";

import { useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import { rupiah, tanggal } from "@/lib/utils";

export type LaporanItem = { id: string; name: string; price: number; qty: number };

export type LaporanOrder = {
  id: string;
  code: string;
  name: string;
  phone: string;
  orderType: string;
  paymentMethod: string;
  total: number;
  status: string;
  handledBy: string | null;
  createdAt: string;
  items: LaporanItem[];
};

const LABEL: Record<string, string> = {
  MENUNGGU_BAYAR: "Menunggu Bayar",
  MENUNGGU_KONFIRMASI: "Menunggu Konfirmasi",
  LUNAS: "Lunas",
  DIBATALKAN: "Dibatalkan",
};

function keTanggalLokal(d: Date) {
  const off = d.getTimezoneOffset();
  const lokal = new Date(d.getTime() - off * 60000);
  return lokal.toISOString().slice(0, 10);
}

export default function LaporanHarian({ rows }: { rows: LaporanOrder[] }) {
  const [tanggalPilih, setTanggalPilih] = useState(() => keTanggalLokal(new Date()));

  const rowsHariIni = useMemo(
    () => rows.filter((r) => keTanggalLokal(new Date(r.createdAt)) === tanggalPilih),
    [rows, tanggalPilih]
  );

  const omzetLunas = rowsHariIni.filter((r) => r.status === "LUNAS").reduce((s, r) => s + r.total, 0);
  const totalSemua = rowsHariIni.reduce((s, r) => s + r.total, 0);

  const unduhCSV = () => {
    const header = ["Kode", "Waktu", "Nama", "HP", "Tipe", "Metode", "Total", "Status", "Ditangani"];
    const baris = rowsHariIni.map((r) => [
      r.code,
      new Date(r.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      r.name,
      r.phone,
      r.orderType === "DELIVERY" ? "Antar" : "Di tempat",
      r.paymentMethod,
      String(r.total),
      LABEL[r.status] ?? r.status,
      r.handledBy ?? "",
    ]);

    const escape = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const csv = [header, ...baris].map((row) => row.map(escape).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-${tanggalPilih}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-4">
      <div className="card flex flex-col gap-3 p-5 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="w-full sm:w-auto">
          <span className="text-xs font-semibold">Pilih tanggal</span>
          <input
            type="date"
            value={tanggalPilih}
            onChange={(e) => setTanggalPilih(e.target.value)}
            className="field mt-1.5"
          />
        </label>
        <button
          type="button"
          onClick={unduhCSV}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-white/70 px-4 py-3.5 text-sm font-semibold transition-colors hover:border-brand-600 sm:w-auto sm:px-7"
        >
          <Download className="size-4 shrink-0" /> Unduh CSV (Excel)
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-4 py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 sm:w-auto sm:px-7"
        >
          <Printer className="size-4 shrink-0" /> Cetak / Simpan PDF
        </button>
      </div>

      <div id="area-laporan" className="card p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
          <div>
            <h2 className="text-lg font-bold">Laporan Penjualan</h2>
            <p className="text-sm text-ink-400">{tanggal(tanggalPilih)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-ink-400">Omzet (lunas)</p>
            <p className="font-[family-name:var(--font-display)] text-2xl font-bold text-brand-600">
              {rupiah(omzetLunas)}
            </p>
          </div>
        </div>

        {rowsHariIni.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink-400">Belum ada pesanan di tanggal ini.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b text-xs uppercase tracking-wide text-ink-400">
                  <th className="py-2 pr-3">Kode</th>
                  <th className="py-2 pr-3">Waktu</th>
                  <th className="py-2 pr-3">Nama</th>
                  <th className="py-2 pr-3">Tipe</th>
                  <th className="py-2 pr-3">Metode</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2 pr-3">Admin</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {rowsHariIni.map((r) => (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="py-2 pr-3 font-medium">{r.code}</td>
                    <td className="py-2 pr-3 text-ink-600">
                      {new Date(r.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                    </td>
                    <td className="py-2 pr-3">{r.name}</td>
                    <td className="py-2 pr-3 text-ink-600">{r.orderType === "DELIVERY" ? "Antar" : "Di tempat"}</td>
                    <td className="py-2 pr-3 text-ink-600">{r.paymentMethod}</td>
                    <td className="py-2 pr-3 text-ink-600">{LABEL[r.status] ?? r.status}</td>
                    <td className="py-2 pr-3 text-ink-600">{r.handledBy ?? "—"}</td>
                    <td className="py-2 text-right font-semibold">{rupiah(r.total)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={7} className="pt-3 text-right text-xs font-semibold uppercase text-ink-400">
                    Total semua pesanan
                  </td>
                  <td className="pt-3 text-right font-bold text-brand-600">{rupiah(totalSemua)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #area-laporan,
          #area-laporan * {
            visibility: visible;
          }
          #area-laporan {
            position: absolute;
            inset: 0;
            box-shadow: none;
            border: none;
          }
        }
      `}</style>
    </div>
  );
}