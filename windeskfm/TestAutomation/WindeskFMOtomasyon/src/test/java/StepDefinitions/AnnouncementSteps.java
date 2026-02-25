package StepDefinitions;

import Pages.Parent;
import Pages._10_SystemManagement.Announcement;
import Pages._9_Space.Zone;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class AnnouncementSteps extends Parent {
    Announcement announcement = new Announcement();

    @And("Announcement Enter WebElement")
    public void announcementEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = announcement.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Announcement Enter WebElement Multy")
    public void announcementEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = announcement.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            announcement.sendKeysFunction(element, value);
        }
    }

    @And("Announcement Click WebElement")
    public void announcementClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = announcement.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Announcement positive Successfully")
    public void announcementPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = announcement.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Announcement negative Successfully")
    public void announcementNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = announcement.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
