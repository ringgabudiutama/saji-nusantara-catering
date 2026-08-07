import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Admin boleh menempel URL gambar dari mana saja.
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
