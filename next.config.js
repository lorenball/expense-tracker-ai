/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required for Docker production image (copies only what's needed to run)
  output: 'standalone',
}

module.exports = nextConfig
