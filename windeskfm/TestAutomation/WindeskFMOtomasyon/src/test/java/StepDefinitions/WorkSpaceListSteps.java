package StepDefinitions;

import Pages.Parent;
import Pages._10_SystemManagement.WorkSpaceList;
import Pages._8_Service.SLA;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class WorkSpaceListSteps extends Parent {
    WorkSpaceList workSpaceList = new WorkSpaceList();

    @And("WorkSpaceList Enter WebElement")
    public void workSpaceListEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = workSpaceList.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("WorkSpaceList Enter WebElement Multy")
    public void workSpaceListEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = workSpaceList.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            workSpaceList.sendKeysFunction(element, value);
        }
    }

    @And("WorkSpaceList Click WebElement")
    public void workSpaceListClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = workSpaceList.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("WorkSpaceList positive Successfully")
    public void workSpaceListPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = workSpaceList.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("WorkSpaceList negative Successfully")
    public void workSpaceListNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = workSpaceList.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
