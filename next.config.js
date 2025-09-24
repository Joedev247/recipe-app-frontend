/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5000',
        pathname: '/api/uploads/**',
      },
      {
        protocol: 'https',
        hostname: '**', // Allow any HTTPS hostname for production
      }
    ],
    domains: ['localhost'], // Fallback for older Next.js versions
  },
}

module.exports = nextConfig