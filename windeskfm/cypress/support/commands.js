// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
//! Add commands to use in other test files
Cypress.Commands.add("login", () => {
  cy.visit("http://localhost:5173/");
  cy.origin("https://keycloak.dev.windeskfm.com", () => {
    cy.get("#username.pf-c-form-control").type("user1");
    cy.get("#password").type("user1");
    cy.get('input[type="submit"]').click();
  });
});
Cypress.Commands.add("exit", () => {
  cy.get(".user-point").should("be.visible").click();
  cy.get(".profile-menu > :nth-child(5) > .p-link")
    .should("be.visible")
    .click();
});
