/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@nexus/ui', '@nexus/shared-types'],
  reactStrictMode: true,
};

module.exports = nextConfig;
