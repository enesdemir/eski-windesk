describe("Workspace List Environment Tab", () => {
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
        cy.get('.active-menuitem > .layout-menu > :nth-child(2) > .p-ripple > .layout-menuitem-text').should("be.visible").click();
        // Click the item named Work Space List
        cy.contains("Work Space List").should("be.visible").click();
        // Click to enter within the first workspace on the list 
        cy.get(':nth-child(1) > :nth-child(1) > .p-button').should("be.visible").click();
        //Click to open environment tab
        cy.contains('Environment').should("be.visible").click();
    });

    it("Add Environment to Workspace Successfully", () => {

        // Handling uncaught exceptions
        cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
        //Wait for page to load
        cy.wait(2000);
        //Click to open Add Environment Form 
        cy.get('.p-toolbar-group-start > .p-button').should("be.visible").click();
        //Click checkbox to select environment
        cy.get('.p-checkbox-box').should("be.visible").click();
        //Click to submit the form
        cy.get('[aria-label="Save"]').should("be.visible").click();
        //Assert the success message
        cy.contains("Successful", { timeout: 8000 }).should("be.visible");
        //Assert that user is in the list
        cy.get('.tabview-demo > :nth-child(2) > :nth-child(1) > :nth-child(1) > :nth-child(2)').within(() => {
            // Check for data in the table
            cy.contains('IFMStructure').scrollIntoView().should("be.visible");
        });

    });
            
});