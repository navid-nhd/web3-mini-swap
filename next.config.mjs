// Project page on GitHub Pages: navid-nhd.github.io/web3-mini-swap
// Set GH_PAGES=true in the deploy workflow; local dev stays at "/".
const repo = 'web3-mini-swap';
const isGhPages = process.env.GH_PAGES === 'true';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'export',
  images: { unoptimized: true },
  ...(isGhPages ? { basePath: `/${repo}`, assetPrefix: `/${repo}/` } : {}),
  webpack: (config) => {
    config.externals.push('pino-pretty', 'lokijs', 'encoding');
    return config;
  },
};

export default nextConfig;
