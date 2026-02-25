//cypress/e2e/groupCreate.cy.js
describe("Group List Page", () => {
    beforeEach(() => {
        // Reuse the login command
        cy.login();
        // Handling uncaught exceptions
        cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
        // Click the menu item named System Management
        cy.get("span.layout-menuitem-text:contains('System Management')").should("be.visible").click();
        //Click the sub menu item named User
        cy.get(".active-menuitem > .layout-menu > :nth-child(1) > .p-ripple").should("be.visible").click();
        // Click the item named Group List
        cy.get(':nth-child(2) > .p-3').should("be.visible").click();
        // Click Create Group button "+" 
        cy.get('.p-toolbar-group-start > .p-button').should("be.visible").click();
    
    });

    it("Create Group Successfully", () => {
         // Handling uncaught exceptions
         cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
        // Load data from the JSON fixture
        cy.fixture("/groupCreate").then((data) => {
            //Click to enter group name input 
            cy.get('.field > .p-inputtext').should("be.visible").type(`${data.groupName}`);
            //Click the submit button
            cy.get('[aria-label="Add"]').should("be.visible").click();
            //Assert the success message is visible
            cy.contains('Successful').should("be.visible");



        });

    });




});