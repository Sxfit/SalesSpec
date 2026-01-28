import pagesConfig from '@ts-max/vite-plugin-pages-config';
import themeTokenPlugin from '@ts-max/vite-plugin-theme-token';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import eslint from 'vite-plugin-eslint2';
import proxy from './setup-proxy';

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react({
      babel: {
        plugins: [
          [
            '@rc-lib/babel-plugin-attribute-wrapper',
            {
              importName: 'hasPermission',
              packageName: '@/commons',
              attributeName: 'r-code',
              conditional: true,
            },
            'permission-remove',
          ],
          [
            '@rc-lib/babel-plugin-attribute-wrapper',
            {
              importName: 'hasPermission',
              packageName: '@/commons',
              attributeName: 'd-code',
              replaceAttributeName: 'disabled',
              negation: true,
            },
            'permission-disabled',
          ],
        ],
        // 强制所有文件都经过 babel 处理，确保插件生效
        parserOpts: {
          plugins: ['jsx'],
        },
      },
    }),
    pagesConfig({
      // routeType: 'config', // 配置化路由
    }),
    themeTokenPlugin({
      file: 'src/theme.module.less',
    }),
    eslint({
      include: ['src/**/*.ts', 'src/**/*.tsx'],
      build: true,
      emitErrorAsWarning: mode === 'development',
      emitWarningAsError: mode !== 'development',
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: {
    outDir: 'build', // 输出目录（默认 dist）
    assetsDir: 'static', // 静态资源目录（默认 assets）
    sourcemap: process.env.VITE_RUN_ENV !== 'production', // 非生产环境开启 sourcemap
    // 代码分割配置
    rollupOptions: {
      output: {
        // 使用对象形式的 manualChunks，Rollup 会自动处理依赖关系
        // 注意：只分割不需要 tree shaking 的包
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-router': ['react-router', 'react-router-dom'],
          'vendor-antd': ['antd'],
        },
      },
    },
  },
  server: {
    open: true, // 自动打开浏览器
    proxy: proxy,
  },
}));
