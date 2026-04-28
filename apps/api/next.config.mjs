/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@sammae/shared', '@sammae/game-core', '@sammae/themes'],
  experimental: {
    typedRoutes: false,
  },
};

export default nextConfig;
