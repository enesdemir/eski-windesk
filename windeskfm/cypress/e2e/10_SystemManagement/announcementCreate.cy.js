//cypress/e2e/announcementCreate.cy.js
describe("Announcement Page", () => {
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
        //Click the sub menu item named Announcement
        cy.get("span.layout-menuitem-text:contains('Announcement')").should("be.visible").click();
        // Click Create Announcement button "+" 
        cy.get("button.p-button-rounded.p-button-primary").should("be.visible").click();
    });


    it("Form Components are functional", () => {
        // Assert that the form title is true
        cy.get(".p-dialog-title").should("be.visible");
        // Title text is visible
        cy.get("#ClientComponentFormNameTitle").should("be.visible");
        // Description text is visible
        cy.get("#ClientComponentFormDescriptionTitle").should("be.visible");
        // Start Date text is visible
        cy.get("#ClientComponentFormInstallationDateTitle").should("be.visible");
        // End Date text is visible
        cy.get("#ClientComponentFormWarrantyStartDateTitle").should("be.visible");
        // Active text is visible
        cy.get("div[aria-label=Active]").should("be.visible");
        // Passive text is visible
        cy.get("div[aria-label=Passive]").should("be.visible");
    });


    it("Active and Passive buttons are clickable", () => {
        // Check Active button is selected
        cy.get("div[aria-label=Active]").should(
            'have.css',
            'background-color',
            'rgb(239, 68, 68)'
        );
        //Click Passive button
        cy.get("div[aria-label=Passive]").click();
        // Check Active button is unselected
        cy.get("div[aria-label=Active]").should(
            'have.css',
            'background-color',
            'rgb(100, 116, 139)'
        );
    });


    it("Form is closable", () => {
       //Click the Close Button
       cy.get("button.p-dialog-header-close").should("be.visible").click();
       //Assert that form title is not visible
       cy.get(".p-dialog-title").should("not.exist");
    });


    it("Announcement Created Successfully", () => {
        // Handling uncaught exceptions
        cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
        // Load data from the JSON fixture
        cy.fixture("./announcementData").then((data) => {
            // Enter the Title Input
            cy.get("#ClientComponentFormNameInputText").should("be.visible").type(`"${data.title}"`);
            // Enter the Description Input
            cy.get("#ClientComponentFormDescriptionInputText").should("be.visible").type(`"${data.description}"`);
            //Select the Start Date
            cy.get("#ClientComponentFormInstallationDateBox").should("be.visible").click();
            // Click Today Button for Start Date
            cy.get("span.p-button-label:contains('Today')").first().should("be.visible").click();
            //Select the End Date
            cy.get("#ClientComponentFormWarrantyStartDateBox").should("be.visible").click();
            // Click Today Button for End Date
            cy.get("span.p-button-label:contains('Today')").last().should("be.visible").click();
            // Click the Submit Button
            cy.get(".p-button-success").should("be.visible").click();
            // Assert that success message is visible
            cy.get(".p-toast-detail").should("be.visible");
            cy.get(".p-datatable-tbody").within(() => {
                // Check for data in the table
                cy.contains(data.title).should("be.visible");
                cy.contains(data.description).should("be.visible");
              });
        });
    });
});