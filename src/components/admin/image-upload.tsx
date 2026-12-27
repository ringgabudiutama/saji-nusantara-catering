"use client";

import { useState } from "react";
import { ImagePlus } from "lucide-react";
import { kecilkanFoto } from "@/lib/kecilkan";

export default function ImageUpload({
  name,
  currentValue,
  label,
}: {
  name: string;
  currentValue?: string;
  label: string;
}) {
  const [preview, setPreview] = useState<string>(currentValue ?? "");

  return (
    <div>
      <span className="text-xs font-semibold">{label}</span>
      <label className="mt-1.5 flex cursor-pointer flex-col items-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed p-4 text-center text-xs text-ink-400 transition-colors hover:border-brand-600 hover:text-brand-600">
        {preview ? (
        
          <img src={preview} alt="Pratinjau" className="h-32 w-full rounded-xl object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 py-4">
            <ImagePlus className="size-6" />
            Ketuk untuk pilih foto
          </span>
        )}
        <input
          name={name}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const input = e.currentTarget;
            const file = input.files?.[0];
            if (!file) return;
            const kecil = await kecilkanFoto(file);
            const isi = new DataTransfer();
            isi.items.add(kecil);
            input.files = isi.files;
            setPreview(URL.createObjectURL(kecil));
          }}
        />
      </label>
      {preview && (
        <button
          type="button"
          onClick={() => setPreview("")}
          className="mt-2 text-[11px] font-semibold text-ink-400 hover:text-brand-600"
        >
          Ganti foto lain
        </button>
      )}
    </div>
  );
}