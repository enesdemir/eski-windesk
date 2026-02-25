package StepDefinitions;

import Pages.Parent;
import Pages._8_Service.Service;
import Pages._8_Service.ServiceDefinitions;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class ServiceDefinitionsSteps extends Parent {
    ServiceDefinitions serviceDefinitions = new ServiceDefinitions();

    @And("ServiceDefinitions Enter WebElement")
    public void serviceDefinitionsEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = serviceDefinitions.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("ServiceDefinitions Enter WebElement Multy")
    public void serviceDefinitionsEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = serviceDefinitions.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            serviceDefinitions.sendKeysFunction(element, value);
        }
    }

    @And("ServiceDefinitions Click WebElement")
    public void serviceDefinitionsClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = serviceDefinitions.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("ServiceDefinitions positive Successfully")
    public void serviceDefinitionsPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = serviceDefinitions.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("ServiceDefinitions negative Successfully")
    public void serviceDefinitionsNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = serviceDefinitions.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
