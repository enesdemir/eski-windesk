package StepDefinitions;

import Pages.Parent;
import Pages._2_MyWorkPlace.MyAgenda;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class MyAgendaSteps extends Parent {
    MyAgenda myAgenda = new MyAgenda();
    @And("MyAgenda Enter WebElement")
    public void myAgendaEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = myAgenda.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("MyAgenda Enter WebElement Multy")
    public void myAgendaEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = myAgenda.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            myAgenda.sendKeysFunction(element, value);
        }
    }

    @And("MyAgenda Click WebElement")
    public void myAgendaClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = myAgenda.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("MyAgenda positive Successfully")
    public void myAgendaPositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = myAgenda.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("MyAgenda negative Successfully")
    public void myAgendaNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = myAgenda.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
