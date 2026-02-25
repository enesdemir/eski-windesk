package StepDefinitions;

import Pages.Parent;
import Pages._3_Asset.Component;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class AssetLibraryComponentSteps extends Parent {
    Component component = new Component();

    @And("Component Enter WebElement")
    public void assetLibraryComponentEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = component.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Component Enter WebElement Multy")
    public void assetLibraryComponentEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = component.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            component.sendKeysFunction(element, value);
        }
    }

    @And("Component Click WebElement")
    public void assetLibraryComponentClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = component.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Component positive Successfully")
    public void assetLibraryComponentPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = component.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Component negative Successfully")
    public void assetLibraryComponentNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = component.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
