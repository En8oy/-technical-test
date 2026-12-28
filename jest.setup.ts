// Global test setup (referenced from package.json → jest.setupFiles)
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// Reanimated / Worklets have native parts (see src/test/reanimated-mock.ts for why not the official mock).
jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
jest.mock('react-native-reanimated', () => require('./src/test/reanimated-mock'));
