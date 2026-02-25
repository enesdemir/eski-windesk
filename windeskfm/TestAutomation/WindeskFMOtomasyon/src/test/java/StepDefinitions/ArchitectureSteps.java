package StepDefinitions;

import Pages.Parent;
import Pages._8_Service.SLA;
import Pages._9_Space.Architecture;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class ArchitectureSteps extends Parent {
    Architecture architecture = new Architecture();

    @And("Architecture Enter WebElement")
    public void architectureEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = architecture.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("Architecture Enter WebElement Multy")
    public void architectureEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = architecture.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            architecture.sendKeysFunction(element, value);
        }
    }

    @And("Architecture Click WebElement")
    public void architectureClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = architecture.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("Architecture positive Successfully")
    public void architecturePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = architecture.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("Architecture negative Successfully")
    public void architectureNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = architecture.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
