describe("Workspace List", () => {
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
        // Click Create Group button "+" 
        cy.get('.p-toolbar-group-start > .p-button').should("be.visible").click();
    });

    it("Create Workspace Successfully", () => {
        // Handling uncaught exceptions
        cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
        // Load data from the JSON fixture
        cy.fixture("/workspaceCreate").then((data) => {
            //Click to open category dropdown
            cy.get('#ClientComponentFormGrid > :nth-child(1) > :nth-child(2) > .p-dropdown > .p-dropdown-trigger').should("be.visible").click();
            //Click to select category option
            cy.get('[aria-label="Help Desk"]').should("be.visible").click();
            //Click to enter workspace name input 
            cy.get('.field > .p-inputtext').should("be.visible").type(`${data.workspaceName}`);
            //Click to open workflows dropdown
            cy.get('.p-multiselect-trigger').should("be.visible").click();
            //Click to select workflow option
            cy.get('.p-multiselect-header > .p-checkbox > .p-checkbox-box').should("be.visible").click();
            //Click to close workflows dropdown
            cy.get('.p-multiselect-trigger').should("be.visible").click();
            //Click to open time zone dropdown 
            cy.get('#ClientComponentFormGrid > :nth-child(5) > :nth-child(2) > .p-dropdown > .p-dropdown-trigger').should("be.visible").click();
            //Click to select time zone option 
            cy.get('[aria-label="Africa/Abidjan"]').scrollIntoView().should("be.visible").click();
            //Click submit button
            cy.get('.p-dialog-header-icons > .p-button').should("be.visible").click();
            // Wait for the POST request to complete
            cy.wait(5000);
            //Assert the success message
            cy.contains("Successful", { timeout: 12000 }).should("be.visible");




        });
    });


});