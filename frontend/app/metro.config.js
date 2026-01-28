const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
// const {
//   createSentryMetroSerializer,
// } = require('@sentry/react-native/dist/js/tools/sentryMetroSerializer');
const { withNativeWind } = require('nativewind/metro');
// const {withSentryConfig} = require('@sentry/react-native/metro');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const projectRoot = __dirname;

const defaultConfig = getDefaultConfig(projectRoot);

// 配置路径别名
const resolverConfig = {
  resolver: {
    sourceExts: [...(defaultConfig.resolver?.sourceExts || []), 'mjs'],
    extraNodeModules: {
      '@': projectRoot + '/src',
    },
  },
};

// 使用 enhanceMiddleware 来处理 @ 别名
const serverConfig = {
  server: {
    enhanceMiddleware: (middleware) => {
      return (req, res, next) => {
        // 将 @/xxx 路径转换为 src/xxx
        if (req.url.startsWith('@/')) {
          req.url = req.url.replace('@/', '/src/');
        }
        return middleware(req, res, next);
      };
    },
  },
};

module.exports =
  withNativeWind(mergeConfig(defaultConfig, resolverConfig, serverConfig), {
    input: './global.css',
  });
