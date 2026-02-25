package StepDefinitions;

import Pages.Parent;
import Pages._10_SystemManagement.GroupList;
import Pages._9_Space.ContactList;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class GroupListSteps extends Parent {
    GroupList groupList = new GroupList();

    @And("GroupList Enter WebElement")
    public void groupListEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = groupList.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("GroupList Enter WebElement Multy")
    public void groupListEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = groupList.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            groupList.sendKeysFunction(element, value);
        }
    }

    @And("GroupList Click WebElement")
    public void groupListClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = groupList.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("GroupList positive Successfully")
    public void groupListPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = groupList.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("GroupList negative Successfully")
    public void groupListNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = groupList.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
