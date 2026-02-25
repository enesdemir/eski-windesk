package StepDefinitions;

import Pages.Parent;
import Pages._9_Space.Architecture;
import Pages._9_Space.ContactList;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class ContactListSteps extends Parent {
    ContactList contactList = new ContactList();

    @And("ContactList Enter WebElement")
    public void contactListEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = contactList.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("ContactList Enter WebElement Multy")
    public void contactListEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = contactList.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            contactList.sendKeysFunction(element, value);
        }
    }

    @And("ContactList Click WebElement")
    public void contactListClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = contactList.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("ContactList positive Successfully")
    public void contactListPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = contactList.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("ContactList negative Successfully")
    public void contactListNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = contactList.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
