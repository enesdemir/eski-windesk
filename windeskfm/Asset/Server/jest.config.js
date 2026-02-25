/** @type {import('ts-jest/dist/types').InitialOptionsTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  moduleNameMapper: {
    '^src/(.*)': '<rootDir>/src/$1',
    '^axios$': require.resolve('axios'),
  },
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest'
  },
  detectOpenHandles: true,
  forceExit: true,
};
