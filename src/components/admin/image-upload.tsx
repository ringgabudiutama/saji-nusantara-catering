"use client";

import { useState } from "react";
import { ImagePlus } from "lucide-react";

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
          // eslint-disable-next-line @next/next/no-img-element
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
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) setPreview(URL.createObjectURL(file));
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