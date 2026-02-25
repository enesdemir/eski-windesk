package StepDefinitions;

import Pages.Parent;
import Pages._5_Purchasing.Acceptance;
import Pages._5_Purchasing.PurchasingRequest;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class PurchasingRequestSteps extends Parent {
    PurchasingRequest purchasingRequest = new PurchasingRequest();

    @And("PurchasingRequest Enter WebElement")
    public void purchasingRequestEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = purchasingRequest.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("PurchasingRequest Enter WebElement Multy")
    public void purchasingRequestEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = purchasingRequest.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            purchasingRequest.sendKeysFunction(element, value);
        }
    }

    @And("PurchasingRequest Click WebElement")
    public void purchasingRequestClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = purchasingRequest.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("PurchasingRequest positive Successfully")
    public void purchasingRequestPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = purchasingRequest.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("PurchasingRequest negative Successfully")
    public void purchasingRequestNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = purchasingRequest.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
