module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.ts'],
  verbose: true,
  coveragePathIgnorePatterns: ['/node_modules/', '/__generated__/', '/__tests__/'],
};
