"use client";

import { useEffect, useRef, useState } from "react";
import { KeyRound, MoreVertical } from "lucide-react";

export default function AdminAccess() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const klik = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", klik);
    return () => document.removeEventListener("mousedown", klik);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Menu lainnya"
        aria-expanded={open}
        className="grid size-8 place-items-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white/80"
      >
        <MoreVertical className="size-4" />
      </button>

      {open && (
        <div className="absolute bottom-full right-0 z-10 mb-2 w-44 overflow-hidden rounded-2xl border border-white/10 bg-[#1b0507] py-1.5 shadow-xl">
          <a
            href="/admin"
            className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
          >
            <KeyRound className="size-3.5" /> Masuk Admin
          </a>
        </div>
      )}
    </div>
  );
}
