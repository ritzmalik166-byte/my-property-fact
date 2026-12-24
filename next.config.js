/** @type {import('next').NextConfig} */
(function normalizeLegacyPublicApiEnv() {
  const v = process.env.NEXT_PUBLIC_API_URL;
  if (typeof v !== "string" || !v.trim()) return;
  const withoutTrailing = v.trim().replace(/\/+$/, "");
  if (/^https?:\/\/apis\.mypropertyfact\.in$/i.test(withoutTrailing)) {
    process.env.NEXT_PUBLIC_API_URL = `${withoutTrailing}/api/v1/`;
  }
})();

function getBackendApiOrigin() {
  // Optional BACKEND_PROXY_URL: where the /api/v1 rewrite forwards to (e.g. http://localhost:8005/api/v1/)
  // when the browser-facing NEXT_PUBLIC_API_URL is the site's own public URL (ngrok, tunnel).
  // Unset = previous behaviour (rewrite to NEXT_PUBLIC_API_URL).
  const raw =
    process.env.BACKEND_PROXY_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8005/api/v1/";
  return String(raw).trim().replace(/\/+$/, "").replace(/\/api\/v1$/i, "");
}

const BASE_CONTENT_SECURITY_POLICY =
  "default-src 'self';media-src 'self' https://otherassets.blob.core.windows.net https://*.cdninstagram.com https://*.fbcdn.net; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; frame-src 'self' https://www.google.com https://*.google.com https://www.googletagmanager.com https://www.youtube.com https://www.youtube-nocookie.com https://www.instagram.com; img-src 'self' https: data: blob:; font-src 'self' https: data:; style-src 'self' 'unsafe-inline' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; connect-src 'self' https:; form-action 'self' https:; upgrade-insecure-requests";

/**
 * Production (https API) gets the original policy unchanged.
 * Local development only: when NEXT_PUBLIC_API_URL is a plain-http localhost/127.0.0.1
 * backend (e.g. http://localhost:8005/api/v1/), allow that origin for API calls and
 * images, and drop upgrade-insecure-requests so the browser does not block it (blocked:csp).
 */
function buildContentSecurityPolicy() {
  const origin = getBackendApiOrigin();
  if (!/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    return BASE_CONTENT_SECURITY_POLICY;
  }
  return BASE_CONTENT_SECURITY_POLICY
    .replace("connect-src 'self' https:", `connect-src 'self' https: ${origin}`)
    .replace("img-src 'self' https: data: blob:", `img-src 'self' https: data: blob: ${origin}`)
    .replace("media-src 'self'", `media-src 'self' ${origin}`)
    .replace("; upgrade-insecure-requests", "");
}

const nextConfig = {
  async rewrites() {
    const apiOrigin = getBackendApiOrigin();
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiOrigin}/api/v1/:path*`,
      },
      // International listings: public URL /projects-in-dubai -> app/(home)/projects-in/[city]
      {
        source: "/projects-in-:city([a-z0-9-]+)",
        destination: "/projects-in/:city",
      },
    ];
  },

  async redirects() {
    return [
      // Old nested URL -> flat /projects-in-{city}
      {
        source: "/projects-in/:city",
        destination: "/projects-in-:city",
        permanent: true,
      },
      // Blog legacy slugs
      {
        source:
          "/blog/taxpoliciesinindiaanoverviewofthesystemanditsimplications",
        destination:
          "/blog/tax-policies-in-india-an-overview-of-the-system-and-its-implications",
        permanent: true,
      },
      {
        source: "/blog/zoningregulationsthingstoknow",
        destination: "/blog/zoning-regulations-things-to-know",
        permanent: true,
      },
      {
        source: "/blog/theultimateguidetobuyingyourfirsthome",
        destination: "/blog/the-ultimate-guide-to-buying-your-first-home",
        permanent: true,
      },
      {
        source: "/blog/new-commercial-projects-delhi-ncr-for-sale",
        destination: "/commercial-property-in-delhi",
        permanent: true,
      },
      {
        source: "/blog/commercial-property-in-noida-sector-18",
        destination: "/commercial-property-in-noida",
        permanent: true,
      },
      {
        source:
          "/blog/top-10-best-luxurious-apartments-in-noida-extension-2025",
        destination: "/apartments-in-noida-extension",
        permanent: true,
      },
      {
        source:
          "/blog/top-3-bhk-flats-in-noida-under-2-crore-affordable-ready-to-move-apartments-2025",
        destination: "/3-bhk-in-noida",
        permanent: true,
      },

      // Hidden builder + projects (Ashiana)
      {
        source: "/builder/ashiana-housing",
        destination: "/",
        permanent: true,
      },
      {
        source: "/ashiana-aaroham",
        destination: "/city/gurugram",
        permanent: true,
      },
      {
        source: "/ashiana-amarah",
        destination: "/city/gurugram",
        permanent: true,
      },
      {
        source: "/ashiana-anmol",
        destination: "/city/gurugram",
        permanent: true,
      },
      {
        source: "/ashiana-mulberry",
        destination: "/city/gurugram",
        permanent: true,
      },
      {
        source: "/ashiana-mulberry-blossom",
        destination: "/city/gurugram",
        permanent: true,
      },

      // Builder legacy/typo slugs
      {
        source: "/builder/gaurs",
        destination: "/builder/gaurs-group",
        permanent: true,
      },
      {
        source: "/builder/anant-raj-builders",
        destination: "/builder/anant-raj",
        permanent: true,
      },
      {
        source: "/builder/bhutani",
        destination: "/builder/bhutani-infra",
        permanent: true,
      },
      { source: "/builder/bptp%7D", destination: "/builder/bptp", permanent: true },
      { source: "/builder/eldeco%7D", destination: "/builder/eldeco", permanent: true },
      {
        source: "/builder/landcraft-builders%7D",
        destination: "/builder/landcraft-builders",
        permanent: true,
      },
      {
        source: "/builder/oasis-group%7D",
        destination: "/builder/oasis-group",
        permanent: true,
      },
      {
        source: "/builder/shubhashish-homes%7D",
        destination: "/builder/shubhashish-homes",
        permanent: true,
      },
      {
        source: "/builder/one-global-/-forbes",
        destination: "/builder/one-global-forbes",
        permanent: true,
      },
      {
        source: "/builder/home-%26-soul",
        destination: "/builder/home-and-soul",
        permanent: true,
      },

      // Invalid/legacy public paths
      { source: "/builder/eleque", destination: "/", permanent: true },
      { source: "/builder/embessy", destination: "/", permanent: true },
      { source: "/builder/irajc-ventures", destination: "/", permanent: true },
      { source: "/landing-pages/disclaimer.html", destination: "/", permanent: true },
      { source: "/landing-pages/eldeco-la-vida-bella", destination: "/", permanent: true },
      { source: "/landing-pages/eldeco-la-vida-bella/thanks", destination: "/", permanent: true },
      { source: "/promotional-pages/eldeco-la-vida-bella", destination: "/", permanent: true },
      { source: "/landing-pages/eldeco-la-villa-bella2", destination: "/", permanent: true },
      { source: "/landing-pages/eldeco-la-villa-bella2/thanks", destination: "/", permanent: true },
      { source: "/promotional-pages/eldeco-la-villa-bella2", destination: "/", permanent: true },
      { source: "/landing-pages/sikka-kimaya", destination: "/", permanent: true },
      { source: "/landing-pages/sikka-kimaya/thanks", destination: "/", permanent: true },
      { source: "/promotional-pages/sikka-kimaya", destination: "/", permanent: true },
      {
        source: "/landing-pages/eldeco-7-peaks",
        destination: "/eldeco-7-peaks",
        permanent: true,
      },
      {
        source: "/landing-pages/eldeco-7-peaks/thank-you",
        destination: "/eldeco-7-peaks/thank-you",
        permanent: true,
      },
      {
        source: "/landing-pages/eldeco-7-peaks/:path*",
        destination: "/eldeco-7-peaks",
        permanent: true,
      },

      { source: "/career", destination: "/join-our-team", permanent: true },

      // Gurgaon → Gurugram (legacy city name)
      { source: "/city/gurgaon", destination: "/city/gurugram", permanent: true },
      {
        source: "/property-rate-and-trend/gurgaon",
        destination: "/property-rate-and-trend/gurugram",
        permanent: true,
      },
      {
        source: "/apartments-in-gurgaon",
        destination: "/apartments-in-gurugram",
        permanent: true,
      },
      {
        source: "/flats-in-gurgaon",
        destination: "/flats-in-gurugram",
        permanent: true,
      },
      {
        source: "/commercial-property-in-gurgaon",
        destination: "/commercial-property-in-gurugram",
        permanent: true,
      },
      {
        source: "/new-projects-in-gurgaon",
        destination: "/new-projects-in-gurugram",
        permanent: true,
      },
      {
        source: "/offices-and-shop-in-gurgaon",
        destination: "/offices-and-shop-in-gurugram",
        permanent: true,
      },
      {
        source: "/:segment((?:\\d+-bhk|[^/]+))-in-gurgaon",
        destination: "/:segment-in-gurugram",
        permanent: true,
      },
      {
        source: "/:floor((?:\\d+-bhk|[^/]+))-:category(new-projects|apartments|commercial|offices-and-shop)-in-gurgaon",
        destination: "/:floor-:category-in-gurugram",
        permanent: true,
      },

      // Dwarka → Delhi (locality listed as separate city in API)
      { source: "/city/dwarka", destination: "/city/delhi", permanent: true },
      {
        source: "/property-rate-and-trend/dwarka",
        destination: "/property-rate-and-trend/delhi",
        permanent: true,
      },
      {
        source: "/apartments-in-dwarka",
        destination: "/apartments-in-delhi",
        permanent: true,
      },
      {
        source: "/flats-in-dwarka",
        destination: "/flats-in-delhi",
        permanent: true,
      },
      {
        source: "/commercial-property-in-dwarka",
        destination: "/commercial-property-in-delhi",
        permanent: true,
      },
      {
        source: "/new-projects-in-dwarka",
        destination: "/new-projects-in-delhi",
        permanent: true,
      },
      {
        source: "/offices-and-shop-in-dwarka",
        destination: "/offices-and-shop-in-delhi",
        permanent: true,
      },
      {
        source: "/:segment((?:\\d+-bhk|[^/]+))-in-dwarka",
        destination: "/:segment-in-delhi",
        permanent: true,
      },
      {
        source: "/:floor((?:\\d+-bhk|[^/]+))-:category(new-projects|apartments|commercial|offices-and-shop)-in-dwarka",
        destination: "/:floor-:category-in-delhi",
        permanent: true,
      },




      {
        source: "/lodha-imperial-goa",
        destination: "/hoabl-imperial-goa",
        permanent: true,
      },
      {
        source: "/__media__/js/netsoltrademark.php",
        destination: "/",
        permanent: true,
      },
    ];
  },


  // Build-time version for Eldeco Greater Noida image URLs (see src/eld-g-noida/lib/noCacheSrc.js).
  env: {
    NEXT_PUBLIC_ELD_IMG_VERSION: String(Date.now()),
  },

  async headers() {
    // Eldeco Greater Noida landing page images: never cached by browsers, proxies or Cloudflare.
    const noStore = [
      { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0" },
      { key: "CDN-Cache-Control", value: "no-store" },
      { key: "Cloudflare-CDN-Cache-Control", value: "no-store" },
      { key: "Pragma", value: "no-cache" },
      { key: "Expires", value: "0" },
    ];
    const eldecoGreaterNoidaImages = [
      { source: "/eld-g-noida/:path*", headers: noStore },
      { source: "/g-noida-updates/:path*", headers: noStore },
    ];
    if (process.env.NODE_ENV !== "production") {
      return eldecoGreaterNoidaImages;
    }
    return [
      ...eldecoGreaterNoidaImages,
      // Ensure crawlers and proxies don't cache robots.txt
      {
        source: "/robots.txt",
        headers: [
          { key: "Cache-Control", value: "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0" },
          { key: "Pragma", value: "no-cache" },
          { key: "Expires", value: "0" },
        ],
      },
      // Homepage ISR: allow CDN edge cache (aligned with `export const revalidate = 60`)
      {
        source: "/",
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=60, stale-while-revalidate=300",
          },
        ],
      },
      // Public ISR routes: allow CDN edge cache without touching /admin, /portal, or /api
      ...[
        "/builder/:path*",
        "/city/:path*",
        "/blog",
        "/blog/:path*",
        "/projects",
        "/projects/:path*",
        "/about-us",
        "/contact-us",
      ].map((source) => ({
        source,
        headers: [
          {
            key: "Cache-Control",
            value: "public, s-maxage=120, stale-while-revalidate=300",
          },
        ],
      })),
      {
        source: "/(.*)",
        headers: [
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains; preload",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          // Previous (original) CSP entry, kept for reference:
          // {
          //   key: "Content-Security-Policy",
          //   value:
          //     "default-src 'self';media-src 'self' https://otherassets.blob.core.windows.net https://*.cdninstagram.com https://*.fbcdn.net; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; frame-src 'self' https://www.google.com https://*.google.com https://www.googletagmanager.com https://www.youtube.com https://www.youtube-nocookie.com https://www.instagram.com; img-src 'self' https: data: blob:; font-src 'self' https: data:; style-src 'self' 'unsafe-inline' https:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; connect-src 'self' https:; form-action 'self' https:; upgrade-insecure-requests",
          // },
          {
            key: "Content-Security-Policy",
            value: buildContentSecurityPolicy(),
          },
        ],
      },
    ];
  },
  // Ensure MUI and other packages are transpiled so vendor chunks are generated correctly
  transpilePackages: ["@mui/material", "@mui/system", "@mui/utils"],
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [45, 60, 65, 68, 70, 75, 88, 100],
    // Cache optimized images longer so repeat visits aren't re-rushed through the optimizer.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    deviceSizes: [640, 750, 828, 1080, 1200, 1400, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 80, 96, 128, 160, 192, 256, 384],
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8005",
        pathname: "/api/v1/get/images/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "8005",
        pathname: "/api/v1/fetch-image/**",
      },
      {
        protocol: "https",
        hostname: "apis.mypropertyfact.in",
        pathname: "/api/v1/get/images/**",
      },
      {
        protocol: "https",
        hostname: "apis.mypropertyfact.in",
        pathname: "/get/images/**",
      },
      {
        protocol: "https",
        hostname: "apis.mypropertyfact.in",
        pathname: "/fetch-image/**",
      },
    ],
  },
  compiler: {
    styledComponents: true,
  },
  experimental: {
    optimizeCss: true,
    optimizePackageImports: [
      "lucide-react",
      "@mui/material",
      "@mui/icons-material",
      "@mui/x-charts",
      "@mui/x-data-grid",
      "@fortawesome/free-solid-svg-icons",
      "@fortawesome/free-brands-svg-icons",
      "@coreui/react",
      "@coreui/icons-react",
      "react-bootstrap",
      "react-icons",
      "framer-motion",
    ],
  },
};

module.exports = nextConfig;
