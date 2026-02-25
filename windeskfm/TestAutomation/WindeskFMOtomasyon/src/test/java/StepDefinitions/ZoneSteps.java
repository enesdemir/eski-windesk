package StepDefinitions;

import Pages.Parent;
import Pages._8_Service.SLA;
import Pages._9_Space.Zone;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class ZoneSteps extends Parent {
    Zone zone = new Zone();

    @And("Zone Enter WebElement")
    public void zoneEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = zone.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Zone Enter WebElement Multy")
    public void zoneEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = zone.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            zone.sendKeysFunction(element, value);
        }
    }

    @And("Zone Click WebElement")
    public void zoneClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = zone.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Zone positive Successfully")
    public void zonePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = zone.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Zone negative Successfully")
    public void zoneNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = zone.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
