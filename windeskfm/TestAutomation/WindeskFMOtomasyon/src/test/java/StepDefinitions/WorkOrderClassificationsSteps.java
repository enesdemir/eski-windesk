package StepDefinitions;

import Pages.Parent;
import Pages._10_SystemManagement.WorkOrderClassifications;
import Pages._10_SystemManagement.WorkSpaceList;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class WorkOrderClassificationsSteps extends Parent {
    WorkOrderClassifications workOrderClassifications = new WorkOrderClassifications();

    @And("WorkOrderClassifications Enter WebElement")
    public void workOrderClassificationsEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = workOrderClassifications.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("WorkOrderClassifications Enter WebElement Multy")
    public void workOrderClassificationsEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = workOrderClassifications.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            workOrderClassifications.sendKeysFunction(element, value);
        }
    }

    @And("WorkOrderClassifications Click WebElement")
    public void workOrderClassificationsClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = workOrderClassifications.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("WorkOrderClassifications positive Successfully")
    public void workOrderClassificationsPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = workOrderClassifications.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("WorkOrderClassifications negative Successfully")
    public void workOrderClassificationsNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = workOrderClassifications.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
