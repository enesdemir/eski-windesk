package StepDefinitions;

import Pages.Parent;
import Pages._6_Maintenance.MaintenancePlan;
import Utilities.GWD;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class MaintenancePlanSteps extends Parent {
    MaintenancePlan maintenancePlan = new MaintenancePlan();

    @And("MaintenancePlan Enter WebElement")
    public void maintenancePlanEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = maintenancePlan.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }

    @And("MaintenancePlan Enter WebElement Multy")
    public void maintenancePlanEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = maintenancePlan.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            maintenancePlan.sendKeysFunction(element, value);
        }
    }

    @And("MaintenancePlan Click WebElement")
    public void maintenancePlanClickWebElement(DataTable dataTable) throws InterruptedException {
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = maintenancePlan.getWebElement(clickElementList.get(i));
            clickElementUsingJS(element);
            Thread.sleep(500);
        }
    }

    private void clickElementUsingJS(WebElement element) {
        JavascriptExecutor jsExecutor = (JavascriptExecutor) GWD.getDriver();
        waitUntilVisible(element);
        jsExecutor.executeScript("arguments[0].click();", element);
    }

    @Then("MaintenancePlan positive Successfully")
    public void maintenancePlanPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = maintenancePlan.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MaintenancePlan negative Successfully")
    public void maintenancePlanNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = maintenancePlan.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
