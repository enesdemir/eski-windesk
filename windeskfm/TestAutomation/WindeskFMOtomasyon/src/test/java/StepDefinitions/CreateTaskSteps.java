/*package StepDefinitions;

import Pages._1_Home.Home;
import Pages._2_MyWorkPlace.MyAgenda;
import Pages._2_MyWorkPlace.MyWorkList;
import Utilities.GWD;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class CreateTaskSteps {
    Home ln = new Home();
    MyWorkList mwp = new MyWorkList();
    MyAgenda myAgenda = new MyAgenda();


    String summaryText = GWD.randomSelectedSummary();
    String descriptionText = GWD.selectedDescription(summaryText);
    String descriptionText2 = "This field is required";

    @Given("Navigate to Work Order Page")
    public void navigateToWorkOrderPage() {
        ln.myWorkPlace.click();
    }

    @When("Should be click reate new task button")
    public void shouldBeClickReateNewTaskButton() {
        mwp.createTaskBtn.click();
    }

    @And("Summary by should be entered")
    public void summaryByShouldBeEntered() {
        mwp.summary.sendKeys(GWD.randomSelectedSummary());
    }

    @And("Requested by should be entered")
    public void requestedByShouldBeEntered() {
        mwp.selectRequestedBy.click();

    }

    @And("Type must be selected")
    public void typeMustBeSelected() {
        mwp.selectType.click();
        mwp.baseTaskType.click();
    }

    @And("Workflow must be selected")
    public void workflowMustBeSelected() {
        mwp.workflow.click();
    }

    @And("Component by should be entered")
    public void componentByShouldBeEntered() {
        mwp.component.click();
    }

    @And("Category must be selected")
    public void categoryMustBeSelected() {
        mwp.selectCategory.click();
        if (mwp.summary.getText().toLowerCase().contains("elektrik") || mwp.summary.getText().toLowerCase().contains("priz")) {
            mwp.selectElectricityCategory.click();
        } else if (mwp.summary.getText().contains(" su ") || mwp.summary.getText().toLowerCase().contains("klima") || mwp.summary.getText().toLowerCase().contains("sıcak")) {
            mwp.selectMechanicCategory.click();
        } else if (mwp.summary.getText().toLowerCase().contains("boya")) {
            mwp.selectBuildingCategory.click();
        }else {
            mwp.selectOtherCategory.click();
        }
    }

    @And("Request type should be selected")
    public void requestTypeShouldBeSelected() {
        mwp.selectRequestType.click();
        mwp.failureRequest.click();
        mwp.technicalFault.click();
    }

    @And("Location must be selected")
    public void locationMustBeSelected() {
        mwp.location.click();
        mwp.rek.click();
    }

    @And("Description must be entered")
    public void descriptionMustBeEntered() {
        mwp.description.sendKeys(GWD.selectedDescription(mwp.summary.getText()));
    }

    @And("Appointment date should be selected")
    public void appointmentDateShouldBeSelected() {
        mwp.appointmentDate.click();
        mwp.todayDateButton.click();
    }

    @And("Should be click Add button")
    public void shouldBeClickAddButton() {
        mwp.addBtn.click();
    }

    @Then("User should be creat new task successfully")
    public void userShouldBeCreatNewTaskSuccessfully() {
    }

    @Then("User should be creat new task successfully with Datatable")
    public void userShouldBeCreatNewTaskSuccessfullyWithDataTable(DataTable dataTable) {
        List<List<String>> summaryList = dataTable.asLists(String.class);
        for (int i = 0; i < summaryList.size(); i++) {
            WebElement element = mwp.getWebElement(summaryList.get(i).get(0));
            mwp.waitUntilVisible(element);

        }
    }
}*/

