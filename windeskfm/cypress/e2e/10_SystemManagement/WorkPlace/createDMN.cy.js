describe("DMN Page", () => {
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
        //Click the sub menu item named Work Place
        cy.get(".active-menuitem > .layout-menu > :nth-child(1) > .p-ripple").should("be.visible").click();
        // Click the item named DMN
        cy.get(':nth-child(2) > .p-3').should("be.visible").click();
        // Click Create DMN button "+" 
        cy.get('.p-toolbar-group-start > .p-button').should("be.visible").click();
    });
    it("DMN Created Successfully", () => {
        // Handling uncaught exceptions
        cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
        // Load data from the JSON fixture
        cy.fixture("/dmnCreate").then((data) => {
            //Enter dmn name input
            cy.get('.field > .p-inputtext').should("be.visible").type(`${data.name}`);
            //Click submit button
            cy.get('[aria-label="Add"]').should("be.visible").click();
            //Assert the success message
            cy.contains("Successful", { timeout: 12000 }).should("be.visible");
        
        });

    });

});