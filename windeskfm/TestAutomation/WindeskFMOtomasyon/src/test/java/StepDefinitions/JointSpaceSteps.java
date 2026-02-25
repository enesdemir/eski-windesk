package StepDefinitions;

import Pages.Parent;
import Pages._9_Space.ContactList;
import Pages._9_Space.JointSpace;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class JointSpaceSteps extends Parent {
    JointSpace jointSpace = new JointSpace();

    @And("JointSpace Enter WebElement")
    public void jointSpaceEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = jointSpace.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("JointSpace Enter WebElement Multy")
    public void jointSpaceEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = jointSpace.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            jointSpace.sendKeysFunction(element, value);
        }
    }

    @And("JointSpace Click WebElement")
    public void jointSpaceClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = jointSpace.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("JointSpace positive Successfully")
    public void jointSpacePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = jointSpace.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("JointSpace negative Successfully")
    public void jointSpaceNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = jointSpace.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
