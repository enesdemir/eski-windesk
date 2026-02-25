package StepDefinitions;

import Pages.Parent;
import Pages._4_Material_Warehouse.Material;
import Pages._5_Purchasing.Acceptance;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class AcceptanceSteps extends Parent {
    Acceptance acceptance = new Acceptance();

    @And("Acceptance Enter WebElement")
    public void acceptanceEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = acceptance.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Acceptance Enter WebElement Multy")
    public void acceptanceEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = acceptance.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            acceptance.sendKeysFunction(element, value);
        }
    }

    @And("Acceptance Click WebElement")
    public void acceptanceClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = acceptance.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Acceptance positive Successfully")
    public void acceptancePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = acceptance.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Acceptance negative Successfully")
    public void acceptanceNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = acceptance.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
