package StepDefinitions;

import Pages.Parent;
import Pages._3_Asset.AssetComponents;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import java.util.List;

public class AssetComponentsSteps extends Parent {
    AssetComponents assetComponents = new AssetComponents();

    @And("AssetComponents Enter WebElement")
    public void assetComponentsEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = assetComponents.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("AssetComponents Enter WebElement Multy")
    public void assetComponentsEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = assetComponents.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            assetComponents.sendKeysFunction(element, value);
        }
    }

    @And("AssetComponents Click WebElement")
    public void assetComponentsClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = assetComponents.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("AssetComponents positive Successfully")
    public void assetComponentsPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = assetComponents.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("AssetComponents negative Successfully")
    public void assetComponentsNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = assetComponents.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
