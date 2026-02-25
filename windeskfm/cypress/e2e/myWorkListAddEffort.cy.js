//npx cypress open
let flag = 0;
describe("Login Page", () => {
  it("Should login successfully", () => {
    // Visit the initial origin
    cy.login();
    cy.on("uncaught:exception", (err, runnable) => {
      // Prevent Cypress from failing the test
      console.log("err", err);
      return false;
    });
    // After login, visit the my-work-list page on the initial origin
    cy.visit("http://localhost:5173/my-work-list");

    // Wait for the table to be fully loaded and then click the specified element
    cy.wait(5000);
    cy.get('.p-datatable-tbody > [tabindex="0"] > :nth-child(1)')
      .should("be.visible")
      .click()
      .then(() => {
        flag += 1; // this will check the number of rows in the table
        console.log("flag value: ", flag);
      });
    cy.get(":nth-child(3) > .row > .col").should("be.visible").click();
    //start date for effort
    cy.get("#startDate").should("be.visible").clear().click();
    cy.get(
      ".p-datepicker-calendar > tbody > :nth-child(3) > :nth-child(1) > span"
    ).click();
    //end date for effort
    cy.get("#endDate").should("be.visible").clear().click();
    cy.get(".p-datepicker-today > span").click();
    //entering type of effort
    cy.get("#type").should("be.visible").click();
    cy.get('[aria-label="Way"]').click();
    //write description
    cy.get(".p-float-label > .p-inputtextarea")
      .should("be.visible")
      .type("Effort for the day cypress");
    //save the effort
    cy.get(".p-dialog-header-icons > .p-button").click();
    ///to check whether the effort is saved or not
    cy.get(":nth-child(2) > .p-tabview-nav-link > .text-base")
      .should("be.visible")
      .click();
    cy.contains(".p-accordion-header-text", "Efforts")
      .should("be.visible")
      .click();
    cy.then(() => {
      cy.contains(
        `.container > :nth-child(${flag}) > .p-datatable > .p-datatable-wrapper > .p-datatable-table > .p-datatable-tbody > tr > :nth-child(5)`,
        "Effort for the day cypress"
      ).should("be.visible");
    });
  });
});
