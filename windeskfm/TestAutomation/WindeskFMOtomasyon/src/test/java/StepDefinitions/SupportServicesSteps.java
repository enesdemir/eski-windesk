package StepDefinitions;

import Pages.Parent;
import Pages._6_Maintenance.MaintenanceSchedule;
import Pages._7_Support.SupportServices;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class SupportServicesSteps extends Parent {
    SupportServices supportServices = new SupportServices();

    @And("SupportServices Enter WebElement")
    public void supportServicesEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = supportServices.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("SupportServices Enter WebElement Multy")
    public void supportServicesEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = supportServices.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            supportServices.sendKeysFunction(element, value);
        }
    }

    @And("SupportServices Click WebElement")
    public void supportServicesClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = supportServices.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("SupportServices positive Successfully")
    public void supportServicesPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = supportServices.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("SupportServices negative Successfully")
    public void supportServicesNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = supportServices.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
