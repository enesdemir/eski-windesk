package StepDefinitions;

import Pages.Parent;
import Pages._8_Service.SLA;
import Pages._8_Service.Service;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class SLASteps extends Parent {
    SLA sla = new SLA();

    @And("SLA Enter WebElement")
    public void slaEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = sla.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("SLA Enter WebElement Multy")
    public void slaEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = sla.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            sla.sendKeysFunction(element, value);
        }
    }

    @And("SLA Click WebElement")
    public void slaClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = sla.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("SLA positive Successfully")
    public void slaPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = sla.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("SLA negative Successfully")
    public void slaNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = sla.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
