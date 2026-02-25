package StepDefinitions;

import Pages.Parent;
import Pages._3_Asset.AssetPerformance;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class AssetPerformanceSteps extends Parent {
    AssetPerformance assetPerformance = new AssetPerformance();

    @And("AssetPerformance Enter WebElement")
    public void assetPerformanceEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = assetPerformance.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("AssetPerformance Enter WebElement Multy")
    public void assetPerformanceEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = assetPerformance.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            assetPerformance.sendKeysFunction(element, value);
        }
    }

    @And("AssetPerformance Click WebElement")
    public void assetPerformanceClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = assetPerformance.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("AssetPerformance positive Successfully")
    public void assetPerformancePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = assetPerformance.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("AssetPerformance negative Successfully")
    public void assetPerformanceNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = assetPerformance.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
