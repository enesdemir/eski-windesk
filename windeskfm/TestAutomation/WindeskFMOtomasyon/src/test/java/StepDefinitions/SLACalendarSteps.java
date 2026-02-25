package StepDefinitions;

import Pages.Parent;
import Pages._8_Service.SLA;
import Pages._8_Service.SLACalendar;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class SLACalendarSteps extends Parent {
    SLACalendar slaCalendar = new SLACalendar();

    @And("SLACalendar Enter WebElement")
    public void slaCalendarEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = slaCalendar.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("SLACalendar Enter WebElement Multy")
    public void slaCalendarEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = slaCalendar.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            slaCalendar.sendKeysFunction(element, value);
        }
    }

    @And("SLACalendar Click WebElement")
    public void slaCalendarClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = slaCalendar.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("SLACalendar positive Successfully")
    public void slaCalendarPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = slaCalendar.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("SLACalendar negative Successfully")
    public void slaCalendarNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = slaCalendar.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
