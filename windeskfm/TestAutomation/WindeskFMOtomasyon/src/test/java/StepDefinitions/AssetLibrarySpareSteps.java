package StepDefinitions;

import Pages.Parent;
import Pages._3_Asset.Spare;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class AssetLibrarySpareSteps extends Parent {
    Spare spare = new Spare();

    @And("Spare Enter WebElement")
    public void assetLibrarySpareEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = spare.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Spare Enter WebElement Multy")
    public void assetLibrarySpareEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = spare.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            spare.sendKeysFunction(element, value);
        }
    }

    @And("Spare Click WebElement")
    public void assetLibrarySpareClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = spare.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Spare positive Successfully")
    public void assetLibrarySparePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = spare.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Spare negative Successfully")
    public void assetLibrarySpareNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = spare.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
