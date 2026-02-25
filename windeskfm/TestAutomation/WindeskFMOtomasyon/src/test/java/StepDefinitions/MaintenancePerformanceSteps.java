package StepDefinitions;

import Pages.Parent;
import Pages._6_Maintenance.MaintenanceDefinitions;
import Pages._6_Maintenance.MaintenancePerformance;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class MaintenancePerformanceSteps extends Parent {
    MaintenancePerformance maintenancePerformance = new MaintenancePerformance();

    @And("MaintenancePerformance Enter WebElement")
    public void maintenancePerformanceEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = maintenancePerformance.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MaintenancePerformance Enter WebElement Multy")
    public void maintenancePerformanceEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = maintenancePerformance.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            maintenancePerformance.sendKeysFunction(element, value);
        }
    }

    @And("MaintenancePerformance Click WebElement")
    public void maintenancePerformanceClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = maintenancePerformance.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("MaintenancePerformance positive Successfully")
    public void maintenancePerformancePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = maintenancePerformance.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MaintenancePerformance negative Successfully")
    public void maintenancePerformanceNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = maintenancePerformance.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
