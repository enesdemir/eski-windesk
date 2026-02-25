package StepDefinitions;

import Pages.Parent;
import Pages._4_Material_Warehouse.Warehouse;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class WarehouseSteps extends Parent {
    Warehouse warehouse = new Warehouse();

    @And("Warehouse Enter WebElement")
    public void warehouseEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = warehouse.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Warehouse Enter WebElement Multy")
    public void warehouseEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = warehouse.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            warehouse.sendKeysFunction(element, value);
        }
    }

    @And("Warehouse Click WebElement")
    public void warehouseClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = warehouse.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Warehouse positive Successfully")
    public void warehousePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = warehouse.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Warehouse negative Successfully")
    public void warehouseNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = warehouse.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
