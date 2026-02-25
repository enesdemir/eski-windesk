//This test contains date pickers. 
//Currently start date is chosen as today and the end date is 30th of September. 
//Test should be revised each time before running
//Test is designed to get todays date

describe("Maintenance Plan Page", () => {

      // Get today's date
  const today = new Date();
  const day = (`0${today.getDate()}`).slice(-2); // Ensure 2 digits (e.g., '07')
  const month = (`0${today.getMonth() + 1}`).slice(-2); // Ensure 2 digits and account for zero-indexed month
  const year = today.getFullYear();
  
  // Add 5 days to today's date
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + 5);

  // Extract day, month, and year for the future date
  const futureDay = (`0${futureDate.getDate()}`).slice(-2); // Ensure 2 digits
  const futureMonth = (`0${futureDate.getMonth() + 1}`).slice(-2); // Ensure 2 digits, months are 0-indexed
  const futureYear = futureDate.getFullYear();

  // Format the future date as DD/MM/YYYY
  const formattedFutureDate = `${futureDay}/${futureMonth}/${futureYear}`;

    // Format the date as DD/MM/YYYY
    const formattedDate = `${day}/${month}/${year}`;
        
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
        // Click the sub menu item named Maintenance Plan
        cy.get('.active-menuitem > .layout-menu > :nth-child(1) > .p-ripple').should("be.visible").click();

        });

        it("Create Maintenance Plan Successfully", () => {
            // Handling uncaught exceptions
            cy.on("uncaught:exception", (err, runnable) => {
                // Prevent Cypress from failing the test
                console.log("err", err);
                return false;
            });
            cy.fixture("/createMaintenancePlan").then((data) => {
                //Click Create Maintenance Plan button
                cy.get('.p-toolbar-group-start > .p-button').should("be.visible").click();
                //Enter name input
                cy.get('.formgrid > :nth-child(1) > .p-inputtext').should("be.visible").type(`${data.name}`);
                //Click to open workflow dropdown
                cy.get('.formgrid > :nth-child(3) > .p-dropdown > .p-dropdown-label').first().should("be.visible").click();
                cy.wait(8000);
                //Click to select workflow option
                cy.get('.p-dropdown-item').should("be.visible").click();
                //Click to open maintenance type dropdown
                cy.get(':nth-child(5) > .p-dropdown > .p-dropdown-trigger').should("be.visible").click();
                //Click to select maintenance type option
                cy.get('[aria-label="Periodic Maintenance"]').should("be.visible").click();
                //Click to open category dropdown
                cy.get(':nth-child(6) > .p-dropdown > .p-dropdown-trigger').should("be.visible").click();
                //Click to select category option
                cy.get('[aria-label="Other"]').should("be.visible").click();
                    //Click to open start date calendar
                    cy.get(':nth-child(8) > .p-calendar > .p-button').should("be.visible").click();
                    //Click to select date-today
                    cy.get('.p-datepicker-today > span').should("be.visible").click();
                    //Click to open end date calendar
                    cy.get(':nth-child(9) > .p-calendar > .p-button').should("be.visible").click();
                    //Click end date text area
                    cy.get(':nth-child(9) > .p-calendar > .p-inputtext').click().type("0");
                    //Click to select end date
                    cy.get(':nth-child(9) > .p-calendar > .p-inputtext').type(formattedFutureDate);

                //Click to open priority dropdown
                cy.get(':nth-child(11) > .p-dropdown > .p-dropdown-trigger').should("be.visible").click();
                // Click to select priority option
                cy.get('[aria-label="Routine "]').should("be.visible").click();

                //Click Scheduler tab
                cy.contains("Scheduler").should("be.visible").click();
                //Click + to open create Scheduler form
                cy.get(':nth-child(1) > .p-toolbar > .p-toolbar-group-start > .p-button').should("be.visible").click();
                //Enter scheduler description
                cy.get('.taskName > :nth-child(1) > .p-inputtext').should("be.visible").type(`${data.definition}`);


                    //Click to open valid from scheduler
                    cy.get('.taskName > :nth-child(2) > .p-calendar > .p-button').should("be.visible").click();
                    //Click to select valid from date
                    cy.get('.p-datepicker-today > span').should("be.visible").click();
                    //Click to open valid until calendar
                    cy.get(':nth-child(3) > .p-calendar > .p-button').should("be.visible").click();
                    //Click end date text area
                    //cy.get(':nth-child(3) > .p-calendar > .p-inputtext').click().type("0");
                    //Click to select end date
                    cy.get(':nth-child(3) > .p-calendar > .p-inputtext').type(formattedFutureDate);
                    //cy.get(':nth-child(3) > .p-calendar > .p-inputtext').click()
                    //Click to open work order start time area
                    cy.get("#calendar-24h").should("be.visible").click().type("014:30");

                //Click to open Official Day Options Dropdown
                cy.get(':nth-child(3) > :nth-child(2) > .p-dropdown > .p-dropdown-trigger').should("be.visible").click();
                //Click to select Official Day option
                cy.get('[aria-label="Ignore"]').should("be.visible").click();
                //Click to open Weeekend Options Dropdown
                cy.get(':nth-child(3) > .p-dropdown > .p-dropdown-trigger').should("be.visible").click();
                //Click to select Weekend option
                cy.get('[aria-label="Ignore"]').should("be.visible").click();
                //Click the submit button
                cy.get('button[title="Submit"]').last().click();

                //Click to open CheckList tab
                cy.contains("Check List").should("be.visible").click();
                //Click to open add checklist form
                cy.get(':nth-child(1) > .p-toolbar > .p-toolbar-group-start > .p-button').should("be.visible").click();
                //Click checkbox to select check list
                cy.get('.p-selection-column > .p-checkbox > .p-checkbox-box').first().should("be.visible").click();
                //Click the submit button
                cy.get('button[title="Submit"]').last().click();
                //Click to open select schedule dropdown
                cy.get('[aria-label="Select a schedule"]').should("be.visible").click();
                //Click to select schedule option
                cy.get('.p-dropdown-item').first().should("be.visible").click();

                
                //Click submit button for whole plan form
                cy.get('.p-dialog-header-icons > .p-button').should("be.visible").click();
                cy.wait(8000);

                //Assert success message
                cy.contains('Successful').should("be.visible");
                cy.get('.card').within(() => {
                    // Check for data in the table
                    cy.contains(data.name).should("be.visible");
                  });
    
                });
            });
    

});