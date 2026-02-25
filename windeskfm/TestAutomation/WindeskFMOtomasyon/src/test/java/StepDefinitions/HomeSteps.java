package StepDefinitions;

import Pages.Parent;
import Pages._1_Home.Home;
import Utilities.GWD;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import java.util.List;


public class HomeSteps extends Parent {
    Home home = new Home();

    @Given("Home Navigate to IFM")
    public void navigateToIFM() {
        GWD.getDriver().get("http://138.201.186.190:30050");
    }

    @And("Home Enter WebElement")
    public void homeEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = home.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }

    @And("Home Enter WebElement Multy")
    public void homeEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = home.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            home.sendKeysFunction(element, value);
        }
    }

    @And("Home Click WebElement")
    public void homeClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = home.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Home positive Successfully")
    public void userShouldLoginSuccessfully() {
        waitUntilVisible(home.notifications);
        Assert.assertTrue(home.notifications.isDisplayed());
    }

    @Then("Home positive unsuccessfully")

    public void userShouldLoginUnsuccessfully() {
        waitUntilVisible(home.invalidMessage);
        Assert.assertTrue(home.invalidMessage.isDisplayed());
    }


/**
    @Then("Home positive Successfully")
    public void homePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = home.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Home negative Successfully")
    public void homeNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = home.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
    */

}
