package StepDefinitions;

import Pages.Parent;
import Pages._3_Asset.SystemComponent;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class AssetDefinitionsSystemComponentSteps extends Parent {
    SystemComponent systemComponent = new SystemComponent();

    @And("SystemComponent Enter WebElement")
    public void assetDefinitionsSystemComponentEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = systemComponent.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("SystemComponent Enter WebElement Multy")
    public void assetDefinitionsSystemComponentEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = systemComponent.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            systemComponent.sendKeysFunction(element, value);
        }
    }

    @And("SystemComponent Click WebElement")
    public void assetDefinitionsSystemComponentClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = systemComponent.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("SystemComponent positive Successfully")
    public void assetDefinitionsSystemComponentPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = systemComponent.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("SystemComponent negative Successfully")
    public void assetDefinitionsSystemComponentNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = systemComponent.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
