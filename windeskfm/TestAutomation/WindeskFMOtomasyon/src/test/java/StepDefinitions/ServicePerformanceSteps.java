package StepDefinitions;

import Pages.Parent;
import Pages._8_Service.Service;
import Pages._8_Service.ServicePerformance;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class ServicePerformanceSteps extends Parent {
    ServicePerformance servicePerformance = new ServicePerformance();

    @And("ServicePerformance Enter WebElement")
    public void servicePerformanceEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = servicePerformance.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("ServicePerformance Enter WebElement Multy")
    public void servicePerformanceEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = servicePerformance.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            servicePerformance.sendKeysFunction(element, value);
        }
    }

    @And("ServicePerformance Click WebElement")
    public void servicePerformanceClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = servicePerformance.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("ServicePerformance positive Successfully")
    public void servicePerformancePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = servicePerformance.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("ServicePerformance negative Successfully")
    public void servicePerformanceNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = servicePerformance.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
