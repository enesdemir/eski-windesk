package StepDefinitions;

import Pages.Parent;
import Pages._9_Space.JointSpace;
import Pages._9_Space.SpaceClassifications;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class SpaceClassificationsSteps extends Parent {
    SpaceClassifications spaceClassifications = new SpaceClassifications();

    @And("SpaceClassifications Enter WebElement")
    public void spaceClassificationsEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = spaceClassifications.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("SpaceClassifications Enter WebElement Multy")
    public void spaceClassificationsEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = spaceClassifications.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            spaceClassifications.sendKeysFunction(element, value);
        }
    }

    @And("SpaceClassifications Click WebElement")
    public void spaceClassificationsClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = spaceClassifications.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("SpaceClassifications positive Successfully")
    public void spaceClassificationsPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = spaceClassifications.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("SpaceClassifications negative Successfully")
    public void spaceClassificationsNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = spaceClassifications.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
