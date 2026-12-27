/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Next.js 16 defaults to quality 75 only; explicitly allow the sharper variants used by the store.
    qualities: [75, 90, 95],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.pexels.com",
        pathname: "/photos/**",
      },
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
