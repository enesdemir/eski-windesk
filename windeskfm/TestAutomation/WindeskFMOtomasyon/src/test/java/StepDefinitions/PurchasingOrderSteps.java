package StepDefinitions;

import Pages.Parent;
import Pages._5_Purchasing.PurchasingDefinitions;
import Pages._5_Purchasing.PurchasingOrder;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class PurchasingOrderSteps extends Parent {
    PurchasingOrder purchasingOrder = new PurchasingOrder();

    @And("PurchasingOrder Enter WebElement")
    public void purchasingOrderEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = purchasingOrder.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("PurchasingOrder Enter WebElement Multy")
    public void purchasingOrderEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = purchasingOrder.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            purchasingOrder.sendKeysFunction(element, value);
        }
    }

    @And("PurchasingOrder Click WebElement")
    public void purchasingOrderClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = purchasingOrder.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("PurchasingOrder positive Successfully")
    public void purchasingOrderPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = purchasingOrder.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("PurchasingOrder negative Successfully")
    public void purchasingOrderNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = purchasingOrder.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
