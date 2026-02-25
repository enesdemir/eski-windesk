package StepDefinitions;

import Pages.Parent;
import Pages._4_Material_Warehouse.MaterialSupplier;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import java.util.List;

public class MaterialSupplierSteps extends Parent {
    MaterialSupplier materialSupplier = new MaterialSupplier();

    @And("MaterialSupplier Enter WebElement")
    public void materialSupplierEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = materialSupplier.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MaterialSupplier Enter WebElement Multy")
    public void materialSupplierEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = materialSupplier.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            materialSupplier.sendKeysFunction(element, value);
        }
    }

    @And("MaterialSupplier Click WebElement")
    public void materialSupplierClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = materialSupplier.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("MaterialSupplier positive Successfully")
    public void materialSupplierPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = materialSupplier.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MaterialSupplier negative Successfully")
    public void materialSupplierNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = materialSupplier.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
