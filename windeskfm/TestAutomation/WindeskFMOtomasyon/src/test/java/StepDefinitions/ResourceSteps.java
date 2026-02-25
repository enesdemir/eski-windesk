package StepDefinitions;

import Pages.Parent;
import Pages._4_Material_Warehouse.MW_Resource;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import java.util.List;

public class ResourceSteps extends Parent {
    MW_Resource resource = new MW_Resource();

    @And("MW_Resource Enter WebElement")
    public void resourceEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = resource.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MW_Resource Enter WebElement Multy")
    public void resourceEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = resource.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            resource.sendKeysFunction(element, value);
        }
    }

    @And("MW_Resource Click WebElement")
    public void resourceClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = resource.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("MW_Resource positive Successfully")
    public void resourcePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = resource.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MW_Resource negative Successfully")
    public void resourceNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = resource.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
