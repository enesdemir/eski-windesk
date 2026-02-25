Cypress.Commands.add("Login", () => {
  it("Should login successfully", () => {
    // Visit the initial origin
    cy.visit("http://localhost:5173/");

    // Use cy.origin to handle the new origin
    cy.origin("http://138.201.186.190:30053", () => {
      // Commands targeting the new origin go here
      cy.get("#username.pf-c-form-control").type("user1");
      cy.get("#password").type("user1");
      cy.get('input[type="submit"]').click();
    });
  });
});
