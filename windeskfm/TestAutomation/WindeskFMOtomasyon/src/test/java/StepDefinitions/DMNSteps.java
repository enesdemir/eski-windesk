package StepDefinitions;

import Pages.Parent;
import Pages._10_SystemManagement.DMN;
import Pages._8_Service.SLA;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class DMNSteps extends Parent {
    DMN dmn = new DMN();

    @And("DMN Enter WebElement")
    public void dmnEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = dmn.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("DMN Enter WebElement Multy")
    public void dmnEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = dmn.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            dmn.sendKeysFunction(element, value);
        }
    }

    @And("DMN Click WebElement")
    public void dmnClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = dmn.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("DMN positive Successfully")
    public void dmnPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = dmn.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("DMN negative Successfully")
    public void dmnNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = dmn.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
