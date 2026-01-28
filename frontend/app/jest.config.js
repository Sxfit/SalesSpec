module.exports = {
  preset: 'react-native',
  setupFiles: ['<rootDir>/test/jest.setup.js'],
  moduleNameMapper: {
    '\\.(css|less|sass|scss)$': '<rootDir>/__mocks__/styleMock.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|@rneui|react-native-reanimated|react-native-gesture-handler|react-native-css-interop|nativewind|react-native-size-matters|react-native-responsive-screen)/)',
  ],
};
