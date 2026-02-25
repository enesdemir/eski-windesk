//cypress/e2e/UserCreate.cy.js
describe("UserPage", () => {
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
        //Click the sub menu item named User
        cy.get(".active-menuitem > .layout-menu > :nth-child(1) > .p-ripple").should("be.visible").click();
        // Click the item named User List
        cy.get('.grid > :nth-child(1) > .p-3').should("be.visible").click();
        // Click Create User button "+" 
        cy.get('.p-toolbar-group-start > .p-button').should("be.visible").click();
    });
//Comment lines will be reviewed to add id for the elemets
    it("Form Components are functional", () => {
        // Assert that the form title is true
        //cy.get('#pr_id_5_header').should("be.visible");
        // General tab name is visible
        //cy.get('#pr_id_17_header_0').should("be.visible").click();
        // General tab name is visible
        //cy.get('#pr_id_55_header_1 > .p-tabview-title').should("be.visible");
        //User Name text is visible
        cy.get('div.pr-4 > label').should("be.visible");
        // Name text is visible
        cy.get(':nth-child(4) > :nth-child(1) > .pr-4 > label').should("be.visible");        
        // Surname text is visible
        cy.get(':nth-child(4) > :nth-child(2) > .pr-4 > label').should("be.visible");  
        // Email text is visible
        cy.get(':nth-child(4) > :nth-child(3) > .align-items-center > label').should("be.visible"); 
        // Company text is visible
        cy.get(':nth-child(5) > :nth-child(1) > .pr-4 > label').should("be.visible");
        // Department text is visible 
        cy.get(':nth-child(5) > :nth-child(2) > .pr-4 > label').should("be.visible");
        // Job Title text is visible
        cy.get(':nth-child(3) > .pr-4 > label').should("be.visible");
        // Tag text should be visible
        cy.get(':nth-child(6) > :nth-child(1) > .pr-4 > label').should("be.visible");
        // Time Zone text should be visible
        cy.get(':nth-child(6) > :nth-child(2) > .align-items-center').should("be.visible");
        //Language text should be visible
        cy.get(':nth-child(6) > :nth-child(3) > .align-items-center').should("be.visible");
        // Landing Page text should be visible
        cy.get(':nth-child(7) > :nth-child(1) > .align-items-center').should("be.visible");
        //Access Type text should be visible
        cy.get(':nth-child(7) > :nth-child(2) > .align-items-center').should("be.visible");
        // Date Format text should be visible
        cy.get(':nth-child(7) > :nth-child(3) > .align-items-center').should("be.visible");
        // Password tab text is visible
        cy.contains('Password').should("be.visible");


    });

    it("Form is closable", () => {
        //Click the Close Button
        cy.get('.p-dialog-header-icon').should("be.visible").click();
        //Assert that form title is not visible
        cy.get("div.pr-4 > label").should("not.exist");
     });
 
     it("User Created Successfully", () => {
        // Handling uncaught exceptions
        cy.on("uncaught:exception", (err, runnable) => {
            // Prevent Cypress from failing the test
            console.log("err", err);
            return false;
        });
        // Load data from the JSON fixture
        cy.fixture("/createUserData").then((data) => {
            //Enter username input
            cy.get('[name="username"]').should("be.visible").type(`${data.username}`);
            //Enter name input
            cy.get('[name="firstName"]').should("be.visible").type(`${data.name}`);
            //Enter surname input
            cy.get('[name="lastName"]').should("be.visible").type(`${data.surname}`);
            //Enter email input
            cy.get('[name="email"]').should("be.visible").type(`${data.email}`);
            //Enter company input
            cy.get('[name="company"]').should("be.visible").type(`${data.company}`);
            //Enter department input
            cy.get('[name="department"]').should("be.visible").type(`${data.department}`);
            //Enter job title input
            cy.get('[name="jobTitle"]').should("be.visible").type(`${data.jobtitle}`);
            //Enter tag input 
            cy.get('[name="tag"]').should("be.visible").type(`${data.tag}`);
            //Click to open time zone dropdown
            cy.get('.flex.w-full > .p-dropdown').should("be.visible").click();
            //Click to select time zone option
            cy.get('[aria-label="(UTC-10:00) Hawaii"]').scrollIntoView().should("be.visible").click();
            //Click to open language dropdown
            cy.get(':nth-child(6) > :nth-child(3) > :nth-child(2) > .p-dropdown').should("be.visible").click();
            //Click to select language option
            cy.get('[aria-label="English"]').scrollIntoView().should("be.visible").click();
            //Click to open landing page dropdown
            cy.get(':nth-child(1) > :nth-child(2) > .p-dropdown').should("be.visible").click();
            //Click to select landing page option
            cy.get('[aria-label="Dashboard"]').scrollIntoView().should("be.visible").click();
            //Click to open access type dropdown
            cy.get(':nth-child(7) > :nth-child(2) > :nth-child(2) > .p-dropdown > .p-dropdown-label').should("be.visible").click();
            //Click to select access type option
            cy.get('[aria-label="Default (Both)"]').scrollIntoView().should("be.visible").click();
            //Click to open date format dropdown
            cy.get(':nth-child(7) > :nth-child(3) > :nth-child(2) > .p-dropdown').should("be.visible").click();
            //Click to select date format option
            cy.get('[aria-label="Day / Month / Year"]').scrollIntoView().should("be.visible").click();
            //Click password tab
            cy.contains('Password').should("be.visible").click();
            //Click to enter password input 
            cy.get('#editUserPassword').should("be.visible").type(`${data.password}`);
            // Click to enter confirm password input    
            cy.get('#confirmPassword').should("be.visible").type(`${data.confirmPassword}`);
            //Click the submit button
            cy.get('.p-dialog-header-icons > .p-button > .p-button-icon').should("be.visible").click();
            //Assert success message
            cy.contains('Successful').should("be.visible");
            cy.get(".p-datatable-tbody").within(() => {
                // Check for data in the table
                cy.contains(data.username).should("be.visible");
              });
        });

     });
     


});