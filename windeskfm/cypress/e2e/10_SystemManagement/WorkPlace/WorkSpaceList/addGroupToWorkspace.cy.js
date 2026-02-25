describe("Workspace List Groups Tab", () => {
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
        //Click to open Groups Tab
        cy.contains('Groups').should("be.visible").click();
    });

    it("Add Group to Workspace Successfully", () => {
        // Handling uncaught exceptions
        cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
        cy.fixture("/addGroupToWorkspace").then((data) => {
            //Wait for page to load
            cy.wait(5000);
            //Click to open Add Group Form 
            cy.get('.p-toolbar-group-start > .p-button').should("be.visible").click();
            //Click to enter group Name
            cy.get('#ClientComponentFormNameInputText').should("be.visible").type(`${data.groupName}`);
            //Click to submit the form
            cy.get('.p-dialog-header-icons > .p-button').should("be.visible").click();
            //Assert the success message
            cy.contains("Successful", { timeout: 8000 }).should("be.visible");
            //Assert that user is in the list
            cy.get('.p-tabview-panels').within(() => {
                // Check for data in the table
                cy.contains(data.groupName).scrollIntoView().should("be.visible");
              });

            });
        });
            


});