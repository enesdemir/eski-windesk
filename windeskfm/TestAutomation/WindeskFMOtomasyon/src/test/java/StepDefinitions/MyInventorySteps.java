package StepDefinitions;

import Pages.Parent;
import Pages._2_MyWorkPlace.MyInventory;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class MyInventorySteps extends Parent {
    MyInventory myInventory = new MyInventory();
    @And("MyInventory Enter WebElement")
    public void myInventoryEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = myInventory.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MyInventory Enter WebElement Multy")
    public void myInventoryEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = myInventory.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            myInventory.sendKeysFunction(element, value);
        }
    }

    @And("MyInventory Click WebElement")
    public void myInventoryClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = myInventory.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("MyInventory positive Successfully")
    public void myInventoryPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = myInventory.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MyInventory negative Successfully")
    public void myInventoryNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = myInventory.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
