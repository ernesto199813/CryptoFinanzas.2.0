import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.10.6', '192.168.10.8', '10.2.0.2', 'localhost', '127.0.0.1'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
