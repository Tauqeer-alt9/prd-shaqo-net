/** @type {import('next').NextConfig} */
const nextConfig = {
    async rewrites() {
        return [
            {
                source: '/api/:path*',
                destination: 'http://shaqonet-node-backend:5001/api/:path*',
            },
        ];
    },
};

export default nextConfig;
