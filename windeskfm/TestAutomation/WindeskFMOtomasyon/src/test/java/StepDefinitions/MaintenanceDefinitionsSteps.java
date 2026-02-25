package StepDefinitions;

import Pages.Parent;
import Pages._6_Maintenance.Checklist;
import Pages._6_Maintenance.MaintenanceDefinitions;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class MaintenanceDefinitionsSteps extends Parent {
    MaintenanceDefinitions maintenanceDefinitions = new MaintenanceDefinitions();

    @And("MaintenanceDefinitions Enter WebElement")
    public void maintenanceDefinitionsEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = maintenanceDefinitions.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MaintenanceDefinitions Enter WebElement Multy")
    public void maintenanceDefinitionsEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = maintenanceDefinitions.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            maintenanceDefinitions.sendKeysFunction(element, value);
        }
    }

    @And("MaintenanceDefinitions Click WebElement")
    public void maintenanceDefinitionsClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = maintenanceDefinitions.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("MaintenanceDefinitions positive Successfully")
    public void maintenanceDefinitionsPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = maintenanceDefinitions.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MaintenanceDefinitions negative Successfully")
    public void maintenanceDefinitionsNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = maintenanceDefinitions.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
