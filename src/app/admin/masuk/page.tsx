"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { masukAdmin } from "@/app/actions";

export default function MasukPage() {
  const [state, action, pending] = useActionState(masukAdmin, null);

  return (
    <div className="wrap grid min-h-svh place-items-center py-16">
      <form action={action} className="card w-full max-w-sm p-8">
        <span className="grid size-12 place-items-center rounded-full bg-brand-50">
          <KeyRound className="size-5 text-brand-600" />
        </span>

        <h1 className="mt-6 text-2xl">Panel Admin</h1>
        <p className="mt-2 text-sm text-ink-600">
          Masukkan password untuk mengubah isi landing page.
        </p>

        <label className="mt-6 block">
          <span className="text-xs font-semibold">Password</span>
          <input name="passcode" type="password" required autoFocus className="field mt-1.5" />
        </label>

        {state && !state.ok && <p className="mt-3 text-xs font-medium text-brand-600">{state.pesan}</p>}

        <button type="submit" disabled={pending} className="btn-primary mt-6 w-full justify-center disabled:opacity-60">
          {pending ? "Memeriksa…" : "Masuk"}
        </button>
      </form>
    </div>
  );
}
