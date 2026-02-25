package StepDefinitions;

import Pages.loginPage;
import Utilities.DriverFactory;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import org.testng.Assert;

public class _01_LoginSteps {
    loginPage winFMPages = new loginPage(DriverFactory.getDriver());


    @When("Enter username and password and click login button")
    public void enterUsernameAndPasswordAndClickLoginButton() {
        winFMPages.enterUsername();
        winFMPages.enterPassword();
        winFMPages.clickLoginButton();
        winFMPages.checkLogin();
    }

    @Then("User should login succesfully")
    public void userShouldLoginSuccesfully() {
        Assert.assertTrue(winFMPages.checkLogin());
    }
}
