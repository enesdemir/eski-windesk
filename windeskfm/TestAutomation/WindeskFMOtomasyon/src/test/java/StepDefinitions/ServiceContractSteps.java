package StepDefinitions;

import Pages.Parent;
import Pages._8_Service.Service;
import Pages._8_Service.ServiceContract;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class ServiceContractSteps extends Parent {
    ServiceContract serviceContract = new ServiceContract();

    @And("ServiceContract Enter WebElement")
    public void serviceContractEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = serviceContract.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("ServiceContract Enter WebElement Multy")
    public void serviceContractEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = serviceContract.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            serviceContract.sendKeysFunction(element, value);
        }
    }

    @And("ServiceContract Click WebElement")
    public void serviceContractClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = serviceContract.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("ServiceContract positive Successfully")
    public void serviceContractPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = serviceContract.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("ServiceContract negative Successfully")
    public void serviceContractNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = serviceContract.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
