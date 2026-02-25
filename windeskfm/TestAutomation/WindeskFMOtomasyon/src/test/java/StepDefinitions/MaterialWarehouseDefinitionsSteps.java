package StepDefinitions;

import Pages.Parent;
import Pages._4_Material_Warehouse.MaterialWarehouseDefinitions;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class MaterialWarehouseDefinitionsSteps extends Parent {
    MaterialWarehouseDefinitions materialWarehouseDefinitions = new MaterialWarehouseDefinitions();

    @And("MaterialWarehouseDefinitions Enter WebElement")
    public void materialWarehouseDefinitionsEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = materialWarehouseDefinitions.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MaterialWarehouseDefinitions Enter WebElement Multy")
    public void materialWarehouseDefinitionsEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = materialWarehouseDefinitions.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            materialWarehouseDefinitions.sendKeysFunction(element, value);
        }
    }

    @And("MaterialWarehouseDefinitions Click WebElement")
    public void materialWarehouseDefinitionsClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = materialWarehouseDefinitions.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("MaterialWarehouseDefinitions positive Successfully")
    public void materialWarehouseDefinitionsPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = materialWarehouseDefinitions.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MaterialWarehouseDefinitions negative Successfully")
    public void materialWarehouseDefinitionsNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = materialWarehouseDefinitions.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
