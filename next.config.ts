import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    allowedDevOrigins: [
      "https://mapa-webapi.henrycerna.com",
      "http://localhost:3000",
    ],
  };

export default nextConfig;
