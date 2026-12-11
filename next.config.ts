import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site: deploy `out/` to any static host (Vercel, Netlify, GitHub Pages, school server).
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
