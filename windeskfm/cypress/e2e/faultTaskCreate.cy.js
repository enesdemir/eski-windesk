import { tasksPage } from "./constants/selector.const";
import { selectDateFromCalendar } from "../support/calendarHelper";

// cypress/integration/fault_task_create_spec.js
describe("Fault Task Create", () => {
  beforeEach(() => {
    // Reuse the login command
    cy.login();
  });

  it("Fault Task Created Successfully", () => {
    cy.on("uncaught:exception", (err, runnable) => {
      // Prevent Cypress from failing the test
      console.log("err", err);
      return false;
    });
    // Load data from the JSON fixture
    cy.fixture("./faultTaskData").then((data) => {
      // Visit the target page
      cy.visit(data.url);

      // Click on the button to create a new task
      cy.get(tasksPage.CREATE_TASK_BUTTON).should("be.visible").click();

      // Select the dropdown trigger
      cy.get("#taskTypeID > .p-dropdown-trigger").should("be.visible").click();

      // Select "Fault" from the dropdown
      cy.get(`[aria-label="${data.taskType}"]`).should("be.visible").click();

      // Type in the task description
      cy.get("#denemeID > .p-inputtext")
        .should("be.visible")
        .type(data.taskDescription);

      // Select an assignee from another dropdown
      cy.get(tasksPage.REQUESTED_BY_BUTTON).should("be.visible").click();

      // Wait for options to load
      cy.wait(5000);

      // Select the assignee from the options
      cy.get(`[aria-label="${data.assignee}"]`).click();

      // Click the button to add more details (assumed to be a search or add button)
      cy.get(".p-inputgroup > .p-button > .p-button-icon")
        .should("be.visible")
        .click();

      // Select the first item in the resulting table
      cy.get(
        ".card > .p-datatable > .p-datatable-wrapper > .p-datatable-table > .p-datatable-tbody "
      ).within(() => {
        // Check for data in the table
        cy.contains(data.component).should("be.visible").click();
      });

      // Select the category
      cy.get(
        ".formgrid > :nth-child(4) > .p-dropdown > .p-dropdown-trigger"
      ).click();
      cy.get(`[aria-label="${data.category}"]`).click();

      // Select the priority
      cy.get(
        ".formgrid > :nth-child(5) > .p-dropdown > .p-dropdown-trigger"
      ).click();
      cy.get(`[aria-label="${data.priority}"]`).click();

      // Select the RequestedType
      cy.get(":nth-child(7) > .p-treeselect > .p-treeselect-trigger").click();
      cy.get(
        `.p-tree-container > :nth-child(${data.requestedType}) > .p-treenode-content`
      ).click();

      // Select the Appointment Date
      cy.get(".p-calendar > .p-button").click();

      // Use the helper function to select the appointment date
      selectDateFromCalendar(data.appointmentDate);
      // Add description
      cy.get(".p-inputtextarea")
        .type(data.additionalDescription)
        .should("be.visible");

      // Intercept the POST request
      cy.intercept("POST", data.postUrl).as("createTask");

      // Save the task
      cy.get(".p-dialog-header-icons > .p-button > .p-button-icon").click();

      // Wait for the POST request to complete
      cy.wait("@createTask");

      // Wait for the toast notification to be visible
      cy.get(".p-toast-detail").should("be.visible");

      // Optionally, verify the content of the toast notification
      cy.get(".p-toast-detail").should("contain.text", "successfully"); // Adjust the text as necessary

      //check the task created by table
      cy.get("#pr_id_3_header_1").click();
      cy.get(".p-datatable-tbody").within(() => {
        // Check for data in the table
        cy.contains(data.assignee).should("be.visible");
        cy.contains(data.taskDescription).should("be.visible");
        cy.contains(data.category).should("be.visible");
      });

      // Exit the page (if you have a specific command for this, otherwise just close the browser)
      //cy.exit();
    });
  });
});
