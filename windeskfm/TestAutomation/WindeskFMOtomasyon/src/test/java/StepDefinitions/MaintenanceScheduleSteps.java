package StepDefinitions;

import Pages.Parent;

import Pages._6_Maintenance.MaintenanceSchedule;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class MaintenanceScheduleSteps extends Parent {
    MaintenanceSchedule maintenanceSchedule = new MaintenanceSchedule();

    @And("MaintenanceSchedule Enter WebElement")
    public void maintenanceScheduleEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = maintenanceSchedule.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MaintenanceSchedule Enter WebElement Multy")
    public void maintenanceScheduleEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = maintenanceSchedule.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            maintenanceSchedule.sendKeysFunction(element, value);
        }
    }

    @And("MaintenanceSchedule Click WebElement")
    public void maintenanceScheduleClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = maintenanceSchedule.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("MaintenanceSchedule positive Successfully")
    public void maintenanceSchedulePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = maintenanceSchedule.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MaintenanceSchedule negative Successfully")
    public void maintenanceScheduleNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = maintenanceSchedule.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
