package StepDefinitions;

import Pages.Parent;
import Pages._4_Material_Warehouse.MaterialRequest;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import java.util.List;

public class MaterialRequestSteps extends Parent {
    MaterialRequest materialRequest = new MaterialRequest();

    @And("MaterialRequest Enter WebElement")
    public void materialEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = materialRequest.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MaterialRequest Enter WebElement Multy")
    public void materialEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = materialRequest.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            materialRequest.sendKeysFunction(element, value);
        }
    }

    @And("MaterialRequest Click WebElement")
    public void materialClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = materialRequest.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("MaterialRequest positive Successfully")
    public void materialPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = materialRequest.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MaterialRequest negative Successfully")
    public void materialNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = materialRequest.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
