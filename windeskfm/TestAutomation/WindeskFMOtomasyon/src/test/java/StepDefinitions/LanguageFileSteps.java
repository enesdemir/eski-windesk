package StepDefinitions;

import Pages.Parent;
import Pages._10_SystemManagement.GroupList;
import Pages._10_SystemManagement.LanguageFile;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.And;
import io.cucumber.java.en.Then;
import org.openqa.selenium.WebElement;
import org.testng.Assert;

import java.util.List;

public class LanguageFileSteps extends Parent {
    LanguageFile languageFile = new LanguageFile();

    @And("LanguageFile Enter WebElement")
    public void languageFileEnterWebElement(DataTable dataTable){
        List<String> enterElementList = dataTable.asList(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = languageFile.getWebElement(enterElementList.get(i));
            clickFunction(element);
        }
    }
    @And("LanguageFile Enter WebElement Multy")
    public void languageFileEnterWebElementMulty(DataTable dataTable){
        List<List<String>> enterElementList = dataTable.asLists(String.class);

        for (int i = 0; i < enterElementList.size(); i++) {
            WebElement element = languageFile.getWebElement(enterElementList.get(i).get(0));
            String value = enterElementList.get(i).get(1);
            languageFile.sendKeysFunction(element, value);
        }
    }

    @And("LanguageFile Click WebElement")
    public void languageFileClickWebElement(DataTable dataTable){
        List<String> clickElementList = dataTable.asList(String.class);
        for (int i = 0; i < clickElementList.size(); i++) {
            WebElement element = languageFile.getWebElement(clickElementList.get(i));
            clickFunction(element);
        }
    }

    @Then("LanguageFile positive Successfully")
    public void languageFilePositiveSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = languageFile.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertTrue(element.isDisplayed());
        }
    }

    @Then("LanguageFile negative Successfully")
    public void languageFileNegativeSuccessfully(DataTable dataTable){
        List<String> successMessage = dataTable.asList(String.class);
        for (int i = 0; i < successMessage.size(); i++) {
            WebElement element = languageFile.getWebElement(successMessage.get(i));
            waitUntilVisible(element);
            Assert.assertFalse(element.isDisplayed());
        }
    }
}
