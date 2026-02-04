/** @type {Detox.DetoxConfig} */
module.exports = {
  testRunner: {
    args: {
      $0: 'jest',
      config: 'e2e/jest.config.js',
    },
    jest: {
      setupTimeout: 120000,
    },
  },
  apps: {
    'ios.debug': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/Sales.app',
      build:
        'xcodebuild -workspace ios/Sales.xcworkspace -scheme Sales -configuration Debug -sdk iphonesimulator -derivedDataPath ios/build',
    },
    'ios.e2e': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/Sales.app',
      build:
        'ENVFILE=.env.e2e xcodebuild -workspace ios/Sales.xcworkspace -scheme Sales -configuration Debug -sdk iphonesimulator -derivedDataPath ios/build',
    },
    'ios.release': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Release-iphonesimulator/Sales.app',
      build:
        'xcodebuild -workspace ios/Sales.xcworkspace -scheme Sales -configuration Release -sdk iphonesimulator -derivedDataPath ios/build',
    },
    'android.debug': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/debug/app-arm64-v8a-debug.apk',
      build: 'cd android && ./gradlew assembleDebug assembleAndroidTest -DtestBuildType=debug',
      reversePorts: [8081],
    },
    'android.release': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/release/app-release.apk',
      build: 'cd android && ./gradlew assembleRelease assembleAndroidTest -DtestBuildType=release',
    },
  },
  devices: {
    simulator: {
      type: 'ios.simulator',
      device: {
        type: 'iPhone Air',
      },
    },
    attached: {
      type: 'android.attached',
      device: {
        adbName: '.*',
      },
    },
    emulator: {
      type: 'android.emulator',
      device: {
        avdName: 'SBP',
      },
    },
  },
  configurations: {
    'ios.sim.debug': {
      device: 'simulator',
      app: 'ios.debug',
      loglevel: 'error', // 关键设置：只输出 error 及以上级别的日志
    },
    'ios.sim.e2e': {
      device: 'simulator',
      app: 'ios.e2e',
      loglevel: 'error',
    },
    'ios.sim.release': {
      device: 'simulator',
      app: 'ios.release',
      loglevel: 'error', // 关键设置：只输出 error 及以上级别的日志
    },
    'android.att.debug': {
      device: 'attached',
      app: 'android.debug',
    },
    'android.att.release': {
      device: 'attached',
      app: 'android.release',
    },
    'android.emu.debug': {
      device: 'emulator',
      app: 'android.debug',
    },
    'android.emu.release': {
      device: 'emulator',
      app: 'android.release',
    },
  },
  artifacts: {
    rootDir: '.artifacts', // 截图存储根目录
    plugins: {
      log: { enabled: true }, // 启用日志记录
      screenshot: {
        enabled: true,
        shouldTakeAutomaticSnapshots: true, // 自动截图
      },
      video: { enabled: true }, // 启用屏幕录制
    },
  },
};
