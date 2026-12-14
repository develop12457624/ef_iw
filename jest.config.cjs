module.exports = {
  projects: [
    {
      displayName: 'Interfaz',
      testEnvironment: 'jsdom',
      setupFilesAfterEnv: ['@testing-library/jest-dom'],
      testMatch: ['**/pruebas/aplicacion.prueba.jsx', '**/pruebas/utilidades.prueba.js'],
    },
    {
      displayName: 'API',
      testEnvironment: 'node',
      testMatch: ['**/pruebas/api.prueba.js'],
    },
  ],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/principal.jsx', 'servidor.cjs'],
  coverageReporters: ['text', 'html'],
};
