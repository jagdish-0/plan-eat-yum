/** @type {import('next').NextConfig} */
const nextConfig = {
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
};

export default nextConfig;
