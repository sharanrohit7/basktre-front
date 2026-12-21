/** @type {import('next').NextConfig} */
const nextConfig = {
  // Vercel runs Next natively (Route Handlers, SSR). Do not use output: "export".
  // Optional for Docker: output: "standalone",

  images: {
    remotePatterns: [
      // { protocol: "https", hostname: "cdn.example.com" },
    ]
  },

  async redirects() {
    return [
      // Agent setup moved to per-agent guides (Dec 2026). 308 keeps old links and rankings.
      { source: "/docs/coding-agents", destination: "/guides", permanent: true }
    ];
  }
};

export default nextConfig;
