describe("Workspace List Users Tab", () => {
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
        //cLick to open Users tab
        cy.contains('Users').should("be.visible").click();
    });

    it("Add User to Workspace Successfully", () => {
        // Handling uncaught exceptions
        cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
            //Click to open Add User Form 
            cy.get('.p-toolbar-group-start > .p-button').should("be.visible").click();
            //Click to select users
            cy.contains('cemresuuzun').should("be.visible").click();
            //Click to submit the form
            cy.get('.p-dialog-header-icons > .p-button').should("be.visible").click();
            //Assert the success message
            cy.contains("Successful", { timeout: 8000 }).should("be.visible");
            //Assert that user is in the list
            cy.get('.p-tabview-panels').within(() => {
                // Check for data in the table
                cy.contains('cemresuuzun').scrollIntoView().should("be.visible");
              });
    });


});