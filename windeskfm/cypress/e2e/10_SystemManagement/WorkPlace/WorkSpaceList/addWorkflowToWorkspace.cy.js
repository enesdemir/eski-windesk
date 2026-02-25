describe("Workspace List Workflow Tab", () => {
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
        //Click to open Folder/Projects Tab
        cy.contains('Workflows').should("be.visible").click();
    });

    it("Add Workflow to Workspace Successfully", () => {
        // Handling uncaught exceptions
        cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
        cy.fixture("/addWorkflowToWorkspace").then((data) => {
            //Enter the name of Workflow
            cy.get('[name="name"]').should("be.visible").type(`${data.name}`);
            //Click to open template dropdown
            cy.get('#template > .p-dropdown-trigger').should("be.visible").click();
            //Click to select template option 
            cy.get('[aria-label="Base Task Type"]').should("be.visible").click();
            //Click the create button
            cy.get('[style="display: flex;"] > :nth-child(3) > .p-button').should("be.visible").click();
            //Assert success message
            cy.contains('Successful').should("be.visible");
            cy.get(':nth-child(1) > .grid > :nth-child(2)').within(() => {
                // Check for data in the table
                cy.contains(data.name).should("be.visible");
              });

            });
        });


});