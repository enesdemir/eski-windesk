describe("Exit Test", () => {
  it("should exit the web page", () => {
    cy.get(".user-point").should("be.visible").click();
    cy.get(".profile-menu > :nth-child(5) > .p-link")
      .should("be.visible")
      .click();
  });
});
