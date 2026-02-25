package StepDefinitions;

import Pages.Parent;
import Pages._2_MyWorkPlace.MyPerformance;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class MyPerformanceSteps extends Parent {
    MyPerformance myPerformance = new MyPerformance();

    @And("MyPerformance Enter WebElement")
    public void myPerformanceEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = myPerformance.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MyPerformance Enter WebElement Multy")
    public void myPerformanceEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = myPerformance.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            myPerformance.sendKeysFunction(element, value);
        }
    }

    @And("MyPerformance Click WebElement")
    public void myPerformanceClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = myPerformance.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("MyPerformance positive Successfully")
    public void myPerformancePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = myPerformance.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MyPerformance negative Successfully")
    public void myPerformanceNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = myPerformance.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
