import { withSentryConfig } from "@sentry/nextjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {
        source: '/providers/3oaks-gaming',
        destination: '/providers/3-oaks-gaming',
        permanent: true,
      },
    ]
  },
  async rewrites() {
    const aggregatorUrl = process.env.AGGREGATOR_URL || 'https://stage.aurion.life';
    return [
      {
        // Proxy all /aggregator/* requests to the Sweep Orchestrator
        source: '/aggregator/:path*',
        destination: `${aggregatorUrl}/:path*`,
      },
    ]
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG ?? "___ORG_SLUG___",
  project: process.env.SENTRY_PROJECT ?? "___PROJECT_SLUG___",

  authToken: process.env.SENTRY_AUTH_TOKEN,

  widenClientFileUpload: true,

  tunnelRoute: "/monitoring",

  silent: !process.env.CI,
});
