import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  // Smaller JavaScript: only the icons that are used are bundled
  experimental: {
    optimizePackageImports: ["react-icons", "lucide-react"],
    // Puts the CSS inside the page instead of a separate file the browser must wait for
    // (removes the "render-blocking request" in PageSpeed). If the build complains about
    // this line, delete it.
    inlineCss: true,
  },
  // Browsers keep the pictures for 30 days (instead of re-checking often).
  // If you replace a picture, give the new file a NEW name so visitors get the new one.
  // The old certificates page now lives inside /education
  async redirects() {
    return [{ source: "/achievements", destination: "/education#certificates", permanent: true }];
  },

  async headers() {
    const cache = [
      {
        key: "Cache-Control",
        value: "public, max-age=2592000, stale-while-revalidate=604800",
      },
    ];
    // Basic protection for every page. No full script/style policy on purpose: it would
    // need testing with inline styles, OAuth, Cloudinary and Turnstile.
    const security = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      // the microphone stays allowed for this site: visitors can record voice messages
      { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
    ];
    return [
      { source: "/:path*", headers: security },
      { source: "/projects/:path*", headers: cache },
      { source: "/assets/:path*", headers: cache },
      { source: "/certificates/:path*", headers: cache },
      { source: "/testimonials/:path*", headers: cache },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // 75 = normal pictures, 80 = profile photos (sharp but lighter than 90), 90 = kept for old uses
    qualities: [75, 80, 85, 90],
    // AVIF is about 20-30% smaller than WebP; browsers that cannot show it get WebP
    formats: ["image/avif", "image/webp"],
    // Resized pictures are kept for 30 days (the default is only 4 hours)
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com", // ভবিষ্যতে Google Login-এর প্রোফাইল ছবির জন্য
      },
    ],
  },
};

export default nextConfig;
