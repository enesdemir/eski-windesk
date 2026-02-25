package StepDefinitions;

import Pages.Parent;
import Pages._10_SystemManagement.AssignUserToGroup;
import Pages._10_SystemManagement.GroupList;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class AssignUserToGroupSteps extends Parent {
    AssignUserToGroup assignUserToGroup = new AssignUserToGroup();

    @And("AssignUserToGroup Enter WebElement")
    public void assignUserToGroupEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = assignUserToGroup.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("AssignUserToGroup Enter WebElement Multy")
    public void assignUserToGroupEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = assignUserToGroup.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            assignUserToGroup.sendKeysFunction(element, value);
        }
    }

    @And("AssignUserToGroup Click WebElement")
    public void assignUserToGroupClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = assignUserToGroup.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("AssignUserToGroup positive Successfully")
    public void assignUserToGroupPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = assignUserToGroup.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("AssignUserToGroup negative Successfully")
    public void assignUserToGroupNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = assignUserToGroup.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
