package StepDefinitions;

import Pages.Parent;
import Pages._5_Purchasing.Acceptance;
import Pages._6_Maintenance.Checklist;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class ChecklistSteps extends Parent {
    Checklist checklist = new Checklist();

    @And("Checklist Enter WebElement")
    public void checklistEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = checklist.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Checklist Enter WebElement Multy")
    public void checklistEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = checklist.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            checklist.sendKeysFunction(element, value);
        }
    }

    @And("Checklist Click WebElement")
    public void checklistClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = checklist.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Checklist positive Successfully")
    public void checklistPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = checklist.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Checklist negative Successfully")
    public void checklistNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = checklist.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
