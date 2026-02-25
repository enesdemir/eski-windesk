package StepDefinitions;

import Pages.Parent;
import Pages._2_MyWorkPlace.Search;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class SearchSteps extends Parent {
    Search search = new Search();

    @And("Search Enter WebElement")
    public void searchEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = search.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Search Enter WebElement Multy")
    public void searchEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = search.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            search.sendKeysFunction(element, value);
        }
    }

    @And("Search Click WebElement")
    public void searchClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = search.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Search positive Successfully")
    public void searchPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = search.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Search negative Successfully")
    public void searchNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = search.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
