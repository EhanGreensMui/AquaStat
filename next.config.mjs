/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  
  // Disable image optimization for local images
  images: {
    unoptimized: true,
  },
  
  // Add empty turbopack config to silence the warning
  turbopack: {},
  
  // Environment variables that should be available on client side
  env: {
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
  },
}

export default nextConfig