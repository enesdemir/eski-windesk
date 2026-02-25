package StepDefinitions;

import Pages.Parent;
import Pages._8_Service.Service;
import Pages._8_Service.ServiceSupplier;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class ServiceSupplierSteps extends Parent {
    ServiceSupplier serviceSupplier = new ServiceSupplier();

    @And("ServiceSupplier Enter WebElement")
    public void serviceSupplierEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = serviceSupplier.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("ServiceSupplier Enter WebElement Multy")
    public void serviceSupplierEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = serviceSupplier.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            serviceSupplier.sendKeysFunction(element, value);
        }
    }

    @And("ServiceSupplier Click WebElement")
    public void serviceSupplierClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = serviceSupplier.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("ServiceSupplier positive Successfully")
    public void serviceSupplierPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = serviceSupplier.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("ServiceSupplier negative Successfully")
    public void serviceSupplierNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = serviceSupplier.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
