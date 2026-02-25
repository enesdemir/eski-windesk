package StepDefinitions;

import Pages.Parent;
import Pages._3_Asset.TypeDefinition;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import java.util.List;

public class AssetDefinitionsTypeDefinitionSteps extends Parent {
    TypeDefinition typeDefinition = new TypeDefinition();

    @And("TypeDefinition Enter WebElement")
    public void assetDefinitionsTypeDefinitionEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = typeDefinition.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("TypeDefinition Enter WebElement Multy")
    public void assetDefinitionsTypeDefinitionEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = typeDefinition.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            typeDefinition.sendKeysFunction(element, value);
        }
    }

    @And("TypeDefinition Click WebElement")
    public void assetDefinitionsTypeDefinitionClickWebElement(DataTable dataTable) throws InterruptedException {
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = typeDefinition.getWebElement(clickElementList.get(i));
            waitUntilVisible(element);
            clickToElement(element);
        }
    }

    @Then("TypeDefinition positive Successfully")
    public void assetDefinitionsTypeDefinitionPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = typeDefinition.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("TypeDefinition negative Successfully")
    public void assetDefinitionsTypeDefinitionNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = typeDefinition.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
