package StepDefinitions;

import Pages.Parent;
import Pages._7_Support.SupportServices;
import Pages._8_Service.Service;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class ServiceSteps extends Parent {
    Service service = new Service();

    @And("Service Enter WebElement")
    public void serviceEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = service.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Service Enter WebElement Multy")
    public void serviceEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = service.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            service.sendKeysFunction(element, value);
        }
    }

    @And("Service Click WebElement")
    public void serviceClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = service.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Service positive Successfully")
    public void servicePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = service.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Service negative Successfully")
    public void serviceNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = service.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
