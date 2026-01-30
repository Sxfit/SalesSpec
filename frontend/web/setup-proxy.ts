import type { ProxyOptions } from 'vite';

const proxy: Record<string, string | ProxyOptions> = {
  '/api/v1/': {
    target: 'http://localhost:8080',
    changeOrigin: true,
    // rewrite: (path: string) => path.replace(/^\/api/, ''),
  },
};

export default proxy;
