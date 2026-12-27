"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Memeriksa status baru tiap beberapa detik, hanya selama halamannya sedang dilihat. */
export default function SegarOtomatis() {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && router.refresh(), 8000);
    return () => clearInterval(t);
  }, [router]);
  return null;
}
