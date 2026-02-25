import { tasksPage } from "./constants/selector.const";
import { selectDateFromCalendar } from "../support/calendarHelper";

// cypress/integration/fault_task_create_spec.js
describe("Fault Task Create", () => {
  beforeEach(() => {
    // Reuse the login command
    cy.login();
  });

  it("Fault Task Created Successfully", () => {
    // Handling uncaught exceptions
    cy.on("uncaught:exception", (err, runnable) => {
      // Prevent Cypress from failing the test
      console.log("err", err);
      return false;
    });
    // Load data from the JSON fixture
    cy.fixture("./additionalSupportTaskData").then((data) => {
      //click the menu item named my worklist place
      cy.get(":nth-child(2) > .p-ripple").click();
      // click the sub menu item named my work list
      cy.get(
        ".active-menuitem > .layout-menu > :nth-child(1) > .p-ripple"
      ).click();
      // click the button named create task "+"
      cy.get(tasksPage.CREATE_TASK_BUTTON).should("be.visible").click();
      // Select the dropdown trigger
      cy.get("#taskTypeID > .p-dropdown-trigger").should("be.visible").click();
      // Select task type from the dropdown "Additional Support"
      cy.get(`[aria-label="Additional Service"]`).should("be.visible").click();
      // Select Requested Type
      cy.get(":nth-child(1) > .p-treeselect > .p-treeselect-trigger").click();
      cy.get(
        ".p-treeselect-items-wrapper > .p-tree > .p-tree-container > .p-treenode > .p-treenode-content"
      ).click();
      // Select the Requested By
      cy.get(".formgrid > :nth-child(2) > .p-dropdown > .p-dropdown-trigger")
        .click()
        .should("be.visible");
      cy.wait(5000);
      cy.get(`[aria-label="${data.assignee}"]`)
        .scrollIntoView()
        .should("be.visible")
        .click();
      // Select Priority
      cy.get(":nth-child(3) > .p-dropdown > .p-dropdown-trigger").click();
      cy.get('[aria-label="Medium"]').click();
      // Select the Appointment Date
      cy.get(".p-calendar > .p-button").click();
      cy.get(
        ".p-datepicker-calendar > tbody > :nth-child(5) > :nth-child(5) > span"
      ).click();
      // Select the Location
      cy.get(":nth-child(5) > .p-treeselect > .p-treeselect-trigger").click();
      cy.get(".p-input-icon-left > .p-inputtext").type(
        `${data.location}{enter}`
      );
      cy.get(".p-treeselect-items-wrapper > .p-tree")
        .contains(`${data.location}`)
        .click();
      // Type in the task description
      cy.get(".p-inputtextarea").type(`"${data.description}"`);
      // Intercept the POST request
      cy.intercept("POST", "http://localhost:3015/task").as("createTask");
      // Click the Submit button
      cy.get(".p-dialog-header-icons > .p-button > .p-button-icon").click();
      // Wait for the POST request to complete
      cy.wait(5000);
      cy.wait("@createTask");
      // Wait for the toast notification to be visible
      cy.get(".p-toast-detail").should("be.visible");
      // Optionally, verify the content of the toast notification
      cy.get(".p-toast-detail").should("contain.text", "successfully"); // Adjust the text as necessary
      //check the task created by table
      cy.contains("Our Works").click();
      cy.get(".p-datatable-tbody").within(() => {
        // Check for data in the table
        cy.contains(data.assignee).should("be.visible");
        cy.contains(data.description).should("be.visible");
      });
    });
  });
});
