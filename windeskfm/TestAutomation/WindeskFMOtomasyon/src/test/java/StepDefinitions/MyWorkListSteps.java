package StepDefinitions;

import Pages.Parent;
import Pages._2_MyWorkPlace.MyWorkList;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.Keys;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class MyWorkListSteps extends Parent {
    MyWorkList myWorkList = new MyWorkList();

    @And("MyWorkList Enter WebElement")
    public void myWorkListEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = myWorkList.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MyWorkList Enter WebElement Multy")
    public void myWorkListEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = myWorkList.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            myWorkList.sendKeysFunction(element, value);
        }
    }

    @And("MyWorkList Click WebElement")
    public void myWorkListClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = myWorkList.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MyWorkList Press Enter WebElement")
    public void myWorkListPressEnterWebElement(DataTable dataTable){
        List<String> pressEnterElementList = dataTable.asList(String.class);
        for (int i = 0; i < pressEnterElementList.size(); i++) {
            WebElement element = myWorkList.getWebElement(pressEnterElementList.get(i));
            pressEnterFunction(element);
        }
    }

    private void pressEnterFunction(WebElement element) {
        element.sendKeys(Keys.ENTER);
    }

    @Then("MyWorkList positive Successfully")
    public void myWorkListPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = myWorkList.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MyWorkList negative Successfully")
    public void myWorkListNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = myWorkList.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
