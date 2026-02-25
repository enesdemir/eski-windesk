describe("Workspace List Folder/Projects Tab", () => {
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
        cy.contains('Folder/Projects').should("be.visible").click();
    });

    it("Add Folder to Workspace Successfully", () => {
        // Handling uncaught exceptions
        cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
        cy.fixture("/addFolderProjectsToWorkspace").then((data) => {
            //Wait for page to load
            cy.wait(5000);
            //Click to open Add Folder Form 
            cy.get('[style="text-align: center; overflow: visible;"] > .p-button').should("be.visible").click();
            //Click to open Container Type Dropdown
            cy.get('.field > .p-dropdown > .p-dropdown-trigger').should("be.visible").click();
            //Click to select folder option
            cy.get('[aria-label="Folder"]').should("be.visible").click();
            //Enter folder name
            cy.get('[name="name"]').should("be.visible").type(`${data.name}`);
            //Enter folder description
            cy.get(':nth-child(1) > :nth-child(2) > .p-inputtext').should("be.visible").type(`${data.description}`);
            //Click to open folder type dropdown
            cy.get(':nth-child(4) > :nth-child(2) > .p-dropdown > .p-dropdown-trigger').should("be.visible").click();
            //Click to select folder type option
            cy.get('[aria-label="Facility"]').should("be.visible").click();
            //Click add button to submit button
            cy.get('[aria-label="Add"]').should("be.visible").click();
            //Assert success message
            cy.contains('Successful').should("be.visible");
            cy.get('.p-tabview-panels').within(() => {
                // Check for data in the table
                cy.contains(data.name).should("be.visible");
              });
            });
        });
            
        


});