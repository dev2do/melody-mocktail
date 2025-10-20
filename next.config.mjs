/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        // remotePatterns: [new URL('https://melodymocktail.blob.core.windows.net/website%2FmmAwsImagesBucket/**')],
        remotePatterns: [
            {
              protocol: 'https',
              hostname: 'melodymocktail.blob.core.windows.net',
              pathname: '/website%2FmmAwsImagesBucket/**',
            },
            {
              protocol: 'https',
              hostname: 'pub-0786be26acbd478dbbded4c3b5781870.r2.dev',
              pathname: '/**',
            },
            {
              protocol: 'https',
              hostname: 'randomuser.me',
              pathname: '/api/portraits/**',
            },
            {
              protocol: 'https',
              hostname: 'example.com',
              pathname: '/**',
            },
            ...(process.env.NEXT_PUBLIC_API_BASE_URL
              ? [{
                  protocol: new URL(process.env.NEXT_PUBLIC_API_BASE_URL).protocol.replace(':', ''),
                  hostname: new URL(process.env.NEXT_PUBLIC_API_BASE_URL).hostname,
                  pathname: '/**',
                }]
              : []),
            {
              protocol: 'https',
              hostname: 't3.ftcdn.net',
              pathname: '/**',
            },
          ],
      },
      
};

export default nextConfig;
