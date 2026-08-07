"use client";

import { useActionState, useEffect } from "react";
import { Save } from "lucide-react";
import { toast } from "sonner";
import { simpanPengaturan } from "@/app/actions";
import { SETTING_FIELDS, type Settings } from "@/lib/settings";
import ImageUpload from "./image-upload";

export default function SettingsForm({ values }: { values: Settings }) {
  const [state, action, pending] = useActionState(simpanPengaturan, null);

  useEffect(() => {
    if (!state) return;
    state.ok ? toast.success(state.pesan) : toast.error(state.pesan);
  }, [state]);

  const grup = [...new Set(SETTING_FIELDS.map((f) => f.group))];

  return (
    <form action={action}>
      <div className="grid gap-5">
        {grup.map((g) => (
          <section key={g} className="card p-6">
            <h2 className="text-base font-bold">{g}</h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {SETTING_FIELDS.filter((f) => f.group === g).map((f) => (
                <div key={f.key} className={f.type === "textarea" || f.type === "image" ? "sm:col-span-2" : ""}>
                  {f.type === "image" ? (
                    <>
                      <ImageUpload name={`${f.key}_file`} currentValue={values[f.key]} label={f.label} />
                      <input type="hidden" name={f.key} value={values[f.key] ?? ""} />
                    </>
                  ) : (
                    <label>
                      <span className="text-xs font-semibold">{f.label}</span>
                      {f.type === "textarea" ? (
                        <textarea name={f.key} rows={3} defaultValue={values[f.key]} className="field mt-1.5" />
                      ) : (
                        <input name={f.key} defaultValue={values[f.key]} className="field mt-1.5" />
                      )}
                    </label>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="sticky bottom-4 mt-6">
        <button type="submit" disabled={pending} className="btn-primary w-full justify-center shadow-lg disabled:opacity-60">
          <Save className="size-4" />
          {pending ? "Menyimpan…" : "Simpan semua perubahan"}
        </button>
      </div>
    </form>
  );
}
