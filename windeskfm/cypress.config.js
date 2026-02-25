const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173', // Adjust this to match your development server's URL
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}', // Default test files pattern
    viewportHeight: 1080, // Default viewport height
    viewportWidth: 1920, // Default viewport width
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
});
