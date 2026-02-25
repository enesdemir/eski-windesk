package StepDefinitions;

import Pages.Parent;
import Pages._3_Asset.Systems;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class AssetDefinitionsSystemsSteps extends Parent {
    Systems systems = new Systems();

    @And("Systems Enter WebElement")
    public void assetDefinitionsSystemsEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = systems.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Systems Enter WebElement Multy")
    public void assetDefinitionsSystemsEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = systems.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            systems.sendKeysFunction(element, value);
        }
    }

    @And("Systems Click WebElement")
    public void assetDefinitionsSystemsClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = systems.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Systems positive Successfully")
    public void assetDefinitionsSystemsPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = systems.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Systems negative Successfully")
    public void assetDefinitionsSystemsNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = systems.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
