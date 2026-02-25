package StepDefinitions;

import Pages.Parent;
import Pages._4_Material_Warehouse.Material;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class MaterialSteps extends Parent {
    Material material = new Material();

    @And("Material Enter WebElement")
    public void materialEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = material.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Material Enter WebElement Multy")
    public void materialEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = material.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            material.sendKeysFunction(element, value);
        }
    }

    @And("Material Click WebElement")
    public void materialClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = material.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Material positive Successfully")
    public void materialPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = material.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Material negative Successfully")
    public void materialNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = material.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
