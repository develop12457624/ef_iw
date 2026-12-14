module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['@testing-library/jest-dom'],
  testMatch: ['**/pruebas/**/*.prueba.js', '**/pruebas/**/*.prueba.jsx'],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/principal.jsx', 'servidor.cjs'],
  coverageReporters: ['text', 'html'],
};
