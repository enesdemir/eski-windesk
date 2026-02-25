package StepDefinitions;

import Pages.Parent;
import Pages._10_SystemManagement.Announcement;
import Pages._10_SystemManagement.User;
import Pages._10_SystemManagement.UserList;
import Utilities.GWD;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class UserListSteps extends Parent {
    UserList userList = new UserList();

    @And("UserList Enter WebElement")
    public void userListEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = userList.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }

    }
    @And("UserList Enter WebElement Multy")
    public void userListEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = userList.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            userList.sendKeysFunction(element, value);
        }
    }

    @And("UserList Click WebElement")
    public void userListClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);

        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = userList.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("UserList positive Successfully")
    public void userListPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = userList.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("UserList negative Successfully")
    public void userListNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = userList.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
