import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const nextConfig: NextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["ably"],
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "placehold.co",
      },
      {
        protocol: "https",
        hostname: "youtu.be",
      },
      {
        protocol: "https",
        hostname: "z7sipov2ivatrhv2.public.blob.vercel-storage.com",
      },
    ],
  },
}
const withNextIntl = createNextIntlPlugin()

export default withNextIntl(nextConfig)
