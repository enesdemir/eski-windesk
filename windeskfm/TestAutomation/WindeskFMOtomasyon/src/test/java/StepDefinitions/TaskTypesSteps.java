package StepDefinitions;

import Pages.Parent;
import Pages._10_SystemManagement.TaskTypes;
import Pages._10_SystemManagement.WorkSpaceList;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class TaskTypesSteps extends Parent {
    TaskTypes taskTypes = new TaskTypes();

    @And("TaskTypes Enter WebElement")
    public void taskTypesEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = taskTypes.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("TaskTypes Enter WebElement Multy")
    public void taskTypesEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = taskTypes.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            taskTypes.sendKeysFunction(element, value);
        }
    }

    @And("TaskTypes Click WebElement")
    public void taskTypesClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = taskTypes.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("TaskTypes positive Successfully")
    public void taskTypesPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = taskTypes.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("TaskTypes negative Successfully")
    public void taskTypesNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = taskTypes.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
