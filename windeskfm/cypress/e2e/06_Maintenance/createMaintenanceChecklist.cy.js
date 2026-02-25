//This test contains date pickers. 
//Currently start date is chosen as today and the end date is 30th of September. 
//Test should be revised each time before running
//Test is designed to get todays date

describe("Maintenance CheckList Page", () => {

    // // Get today's date
    // const today = new Date();
    // const day = (`0${today.getDate()}`).slice(-2); // Ensure 2 digits (e.g., '07')
    // const month = (`0${today.getMonth() + 1}`).slice(-2); // Ensure 2 digits and account for zero-indexed month
    // const year = today.getFullYear();

    // // Add 5 days to today's date
    // const futureDate = new Date();
    // futureDate.setDate(today.getDate() + 5);

    // // Extract day, month, and year for the future date
    // const futureDay = (`0${futureDate.getDate()}`).slice(-2); // Ensure 2 digits
    // const futureMonth = (`0${futureDate.getMonth() + 1}`).slice(-2); // Ensure 2 digits, months are 0-indexed
    // const futureYear = futureDate.getFullYear();

    // // Format the future date as DD/MM/YYYY
    // const formattedFutureDate = `${futureDay}/${futureMonth}/${futureYear}`;

    // // Format the date as DD/MM/YYYY
    // const formattedDate = `${day}/${month}/${year}`;
      
  beforeEach(() => {
      // Reuse the login command
      cy.login();
      // Handling uncaught exceptions
      cy.on("uncaught:exception", (err, runnable) => {
          // Prevent Cypress from failing the test
          console.log("err", err);
          return false;
      });
      // Click the menu item named Maintenance
      cy.get("span.layout-menuitem-text:contains('Maintenance')").should("be.visible").click();
      // Click the sub menu item named Checklist
      cy.get('.active-menuitem > .layout-menu > :nth-child(5) > .p-ripple').should("be.visible").click();

      });

      it("Create Maintenance Checklist Successfully", () => {
          // Handling uncaught exceptions
          cy.on("uncaught:exception", (err, runnable) => {
              // Prevent Cypress from failing the test
              console.log("err", err);
              return false;
          });
          cy.fixture("/createMaintenanceChecklist").then((data) => {
                //Click Create Checklist button
                cy.get('.p-toolbar-group-start > .p-button').should("be.visible").click();
                //Enter name input
                cy.get('#ClientComponentFormNameInputText').should("be.visible").type(`${data.name}`);
                //Enter description input
                cy.get('#ClientComponentFormDescriptionInputText').should("be.visible").type(`${data.description}`);
                //Enter esimated time input
                cy.get('.p-inputgroup > .p-inputtext').should("be.visible").type(`${data.estimatedTime}`);
                //Open validity date calendar
                cy.get('.p-calendar > .p-button').should("be.visible").click();
                //Click to select date-today
                cy.get('.p-datepicker-today > span').should("be.visible").click();
                //Click to enter version no
                cy.get(':nth-child(5) > .p-inputtext').should("be.visible").type(`${data.versionNo}`);
                //Click the submit button
                cy.get('button[title="Submit"]').last().click();
                cy.wait(7000);
                //Assert success message
                cy.contains('Successful').should("be.visible");
                cy.get('.card').within(() => {
                    // Check for data in the table
                    cy.contains(data.name).should("be.visible");
                    });
    
                });
          });
  

});