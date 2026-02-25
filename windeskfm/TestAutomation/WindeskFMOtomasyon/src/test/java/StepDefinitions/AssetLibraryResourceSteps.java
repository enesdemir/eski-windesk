package StepDefinitions;

import Pages.Parent;
import Pages._3_Asset.Resource;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import java.util.List;

public class AssetLibraryResourceSteps extends Parent {
    Resource AssetLibraryResource = new Resource();

    @And("Resource Enter WebElement ")
    public void assetLibraryResourceEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = AssetLibraryResource.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Resource Enter WebElement Multy")
    public void assetLibraryResourceEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = AssetLibraryResource.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            AssetLibraryResource.sendKeysFunction(element, value);
        }
    }

    @And("Resource Click WebElement")
    public void assetLibraryResourceClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = AssetLibraryResource.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Resource positive Successfully")
    public void assetLibraryResourcePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = AssetLibraryResource.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Resource negative Successfully")
    public void assetLibraryResourceNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = AssetLibraryResource.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
