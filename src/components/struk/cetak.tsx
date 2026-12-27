"use client";

import { Printer } from "lucide-react";

export default function Cetak() {
  return <button type="button" onClick={() => window.print()} className="btn-ghost flex-1"><Printer className="size-4" /> Cetak atau simpan PDF</button>;
}
