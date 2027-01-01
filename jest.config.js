module.exports = {
  preset: '@react-native/jest-preset',
  // React Native ilk yuklemede yavas derleniyor.
  testTimeout: 30000,
  setupFiles: ['./jest.setup.js'],
  // react-navigation, redux ve benzeri paketler ESM olarak yayımlanıyor.
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?|@react-navigation|react-redux|@reduxjs|immer|redux|reselect|redux-thunk)/|@react-native)',
  ],
};
