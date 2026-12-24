import type { NextConfig } from "next";

// Static export: `next build` writes plain HTML/CSS/JS to /out, which Netlify serves as-is.
// That keeps the /admin CMS and netlify/functions working exactly as before.
// The chat button needs both the on switch and an API key. Only this yes/no reaches the browser, never the key.
const assistantReady = process.env.NEXT_PUBLIC_ASSISTANT_ENABLED === "true" && Boolean(process.env.ANTHROPIC_API_KEY?.trim());

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  env: { ASSISTANT_READY: String(assistantReady) },
};

export default nextConfig;
