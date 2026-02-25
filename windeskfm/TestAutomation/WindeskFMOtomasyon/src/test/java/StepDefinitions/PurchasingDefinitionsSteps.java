package StepDefinitions;

import Pages.Parent;
import Pages._5_Purchasing.PurchasingDefinitions;
import Pages._5_Purchasing.PurchasingRequest;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class PurchasingDefinitionsSteps extends Parent {
    PurchasingDefinitions purchasingDefinitions = new PurchasingDefinitions();

    @And("PurchasingDefinitions Enter WebElement")
    public void purchasingDefinitionsEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = purchasingDefinitions.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("PurchasingDefinitions Enter WebElement Multy")
    public void purchasingDefinitionsEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = purchasingDefinitions.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            purchasingDefinitions.sendKeysFunction(element, value);
        }
    }

    @And("PurchasingDefinitions Click WebElement")
    public void purchasingDefinitionsClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = purchasingDefinitions.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("PurchasingDefinitions positive Successfully")
    public void purchasingDefinitionsPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = purchasingDefinitions.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("PurchasingDefinitions negative Successfully")
    public void purchasingDefinitionsNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = purchasingDefinitions.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
