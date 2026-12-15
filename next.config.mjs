import { readFileSync } from "node:fs";

const characters = JSON.parse(readFileSync(new URL("./data/characters.json", import.meta.url), "utf8"));

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      // Each audition PDF is served as a download named after its character,
      // so it saves with the right name on desktop and mobile.
      ...characters.map((c) => ({
        source: `/audition-sides/${c.sidesFile}`,
        headers: [
          { key: "Content-Type", value: "application/pdf" },
          { key: "Content-Disposition", value: `attachment; filename="${c.downloadName}"` },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      })),
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
