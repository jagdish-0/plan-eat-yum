/** @type {import('next').NextConfig} */
const nextConfig = (phase) => ({
  // Keep production builds from overwriting a running development server.
  distDir: phase === 'phase-development-server' ? '.next-dev' : '.next',
  onDemandEntries: {
    // Keep recently visited pages hot in memory longer to avoid frequent recompiles.
    maxInactiveAge: 25 * 60 * 1000,
    pagesBufferLength: 8,
  },
  experimental: {
    optimizePackageImports: ["antd", "@ant-design/icons", "react-icons"],
  },
  sassOptions: {
    silenceDeprecations: ["legacy-js-api", "import"],
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      ],
    }];
  },
});

export default nextConfig;
