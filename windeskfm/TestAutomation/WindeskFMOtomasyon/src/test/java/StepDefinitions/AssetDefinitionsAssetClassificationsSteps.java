package StepDefinitions;

import Pages.Parent;
import Pages._3_Asset.AssetClassifications;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class AssetDefinitionsAssetClassificationsSteps extends Parent {
    AssetClassifications assetClassifications = new AssetClassifications();

    @And("AssetClassifications Enter WebElement")
    public void assetDefinitionsAssetClassificationsEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = assetClassifications.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("AssetClassifications Enter WebElement Multy")
    public void assetDefinitionsAssetClassificationsEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = assetClassifications.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            assetClassifications.sendKeysFunction(element, value);
        }
    }

    @And("AssetClassifications Click WebElement")
    public void assetDefinitionsAssetClassificationsClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = assetClassifications.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("AssetClassifications positive Successfully")
    public void assetDefinitionsAssetClassificationsPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = assetClassifications.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("AssetClassifications negative Successfully")
    public void assetDefinitionsAssetClassificationsNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = assetClassifications.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
