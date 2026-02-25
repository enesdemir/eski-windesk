//This test contains date pickers. 
//Currently start date is chosen as today and the end date is 30th of September. 
//Test should be revised each time before running
//Test is designed to get todays date

describe("Support Plan Page", () => {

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
      // Click the menu item named Support
      cy.get("span.layout-menuitem-text:contains('Support')").should("be.visible").click();
      // Click the sub menu item named Maintenance Plan
      cy.get('.active-menuitem > .layout-menu > :nth-child(1) > .p-ripple').should("be.visible").click();

      });

      it("Edit Support Plan Successfully", () => {
          // Handling uncaught exceptions
          cy.on("uncaught:exception", (err, runnable) => {
              // Prevent Cypress from failing the test
              console.log("err", err);
              return false;
          });
          cy.fixture("/createSupportPlan").then((data) => {
             //Click three dots of first element
             cy.get(':nth-child(1) > [style="overflow: visible; text-align: center;"] > .maintenance-detail-actions > .pi').first().should("be.visible").click();
            //Click the edit button
            cy.get('.p-menu-list > :nth-child(1) > .p-menuitem-link').should("be.visible").click();
            //Assert form is opened
            cy.contains("Edit Support Service Plan").should("be.visible");
            //Clear name input
            cy.get('[name="name"]').click().clear();
            //Click name input to edit
            cy.get('[name="name"]').should("be.visible").type(`${data.editedName}`);
              
              //Click submit button for whole plan form
              cy.get('.p-dialog-header-icons > .p-button').should("be.visible").click();
              cy.wait(7000);

              //Assert success message
              cy.contains('Successful').should("be.visible");
              cy.get('.card').first().within(() => {
                  // Check for data in the table
                  cy.contains(data.name).should("be.visible");
                });
  
              });
          });
  

});