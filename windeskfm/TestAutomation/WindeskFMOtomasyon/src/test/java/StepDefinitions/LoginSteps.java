package StepDefinitions;

import Pages.*;
import Pages._1_Home.Home;
import Pages._2_MyWorkPlace.MyWorkList;
import Pages._3_Asset.Component;
import Pages._4_Material_Warehouse.MaterialRequest;
import Utilities.GWD;
import io.cucumber.datatable.DataTable;
import io.cucumber.java.en.*;
import org.openqa.selenium.WebElement;
import org.testng.Assert;
import java.util.List;

public class LoginSteps extends Parent {
    Home home = new Home();
    MyWorkList myWorkPlaces = new MyWorkList();
    MaterialRequest materialWarehouseManagement = new MaterialRequest();
    Component assetLibrary = new Component();
    Maintenance workPlacesManagement = new Maintenance();
    _06_Facility facility = new _06_Facility();
    _07_UserManagement userManagement = new _07_UserManagement();
    _08_TechniqueWorkSpace techniqueWorkSpace = new _08_TechniqueWorkSpace();
    @Given("Navigate to IFM")
    public void navigateToIFM() {

        GWD.getDriver().get("https://tesisyonetimi.ifm.gov.tr/");
    }


    @When("Enter username and password")
    public void enterUsernameAndPassword(DataTable dataTable) {
        List<List<String>> userAccountList = dataTable.asLists(String.class);

        for (int i = 0; i < userAccountList.size(); i++) {
            WebElement element = home.getWebElement(userAccountList.get(i).get(0));
            String value = userAccountList.get(i).get(1);
            home.sendKeysFunction(element, value);
        }
    }
/**
    @Then("User should login successfully")
    public void userShouldLoginSuccessfully() {
        waitUntilVisible(home.notifications);
        Assert.assertTrue(home.notifications.isDisplayed());
    }
*/

    @And("Enter Dialog Content WebElement List")
    public void enterDialogContentWebElementList(DataTable dataTable) {
        List<List<String>> userAccountList = dataTable.asLists(String.class);

            for (int i = 0; i < userAccountList.size(); i++) {
                WebElement element = home.getWebElement(userAccountList.get(i).get(0));
                String value = userAccountList.get(i).get(1);
                home.sendKeysFunction(element, value);
            }
    }

    @And("Click Dialog Content WebElement button")
    public void clickDialogContentWebElementButton(DataTable dataTable) {
        List<String> buttonList = dataTable.asList(String.class);

        for (int i = 0; i < buttonList.size(); i++) {
            WebElement element = home.getWebElement(buttonList.get(i));
            clickFunction(element);
        }
    }

    @And("Enter Home WebElement List")
    public void enterHomeWebElementList(DataTable dataTable) {
        List<List<String>> userAccountList = dataTable.asLists(String.class);

        for (int i = 0; i < userAccountList.size(); i++) {
            WebElement element = home.getWebElement(userAccountList.get(i).get(0));
            String value = userAccountList.get(i).get(1);
            home.sendKeysFunction(element, value);
        }
    }
    @And("Click Home WebElement button")
    public void clickHomeWebElementButton(DataTable dataTable) {
        List<String> buttonList = dataTable.asList(String.class);

        for (int i = 0; i < buttonList.size(); i++) {
            WebElement element = home.getWebElement(buttonList.get(i));
            clickFunction(element);
        }
    }

    @And("Enter My Work Places WebElement List")
    public void enterMyWorkPlacesWebElementList(DataTable dataTable) {
        List<List<String>> userAccountList = dataTable.asLists(String.class);

        for (int i = 0; i < userAccountList.size(); i++) {
            WebElement element = myWorkPlaces.getWebElement(userAccountList.get(i).get(0));
            String value = userAccountList.get(i).get(1);
            myWorkPlaces.sendKeysFunction(element, value);
        }
    }

    @And("Click My Work Places WebElement button")
    public void clickMyWorkPlacesWebElementButton(DataTable dataTable) {
        List<String> buttonList = dataTable.asList(String.class);

        for (int i = 0; i < buttonList.size(); i++) {
            WebElement element = myWorkPlaces.getWebElement(buttonList.get(i));
            clickFunction(element);
        }
    }

    @And("Enter Material Warehouse Management WebElement List")
    public void enterMaterialWarehouseManagementWebElementList(DataTable dataTable) {
        List<List<String>> userAccountList = dataTable.asLists(String.class);

        for (int i = 0; i < userAccountList.size(); i++) {
            WebElement element = materialWarehouseManagement.getWebElement(userAccountList.get(i).get(0));
            String value = userAccountList.get(i).get(1);
            materialWarehouseManagement.sendKeysFunction(element, value);
        }
    }
    @And("Click Material Warehouse Management WebElement button")
    public void clickMaterialWarehouseManagementWebElementButton(DataTable dataTable) {
        List<String> buttonList = dataTable.asList(String.class);

        for (int i = 0; i < buttonList.size(); i++) {
            WebElement element = materialWarehouseManagement.getWebElement(buttonList.get(i));
            clickFunction(element);
        }
    }

    @And("Enter AssetLibrary WebElement List")
    public void enterAssetWebElementList(DataTable dataTable) {
        List<List<String>> userAccountList = dataTable.asLists(String.class);

        for (int i = 0; i < userAccountList.size(); i++) {
            WebElement element = assetLibrary.getWebElement(userAccountList.get(i).get(0));
            String value = userAccountList.get(i).get(1);
            assetLibrary.sendKeysFunction(element, value);
        }
    }
    @And("Click AssetLibrary WebElement button")
    public void clickAssetWebElementButton(DataTable dataTable) {
        List<String> buttonList = dataTable.asList(String.class);

        for (int i = 0; i < buttonList.size(); i++) {
            WebElement element = assetLibrary.getWebElement(buttonList.get(i));
            clickFunction(element);
        }
    }

    @And("Enter Work Places Management WebElement List")
    public void enterWorkPlacesManagementWebElementList(DataTable dataTable) {
        List<List<String>> userAccountList = dataTable.asLists(String.class);

        for (int i = 0; i < userAccountList.size(); i++) {
            WebElement element = workPlacesManagement.getWebElement(userAccountList.get(i).get(0));
            String value = userAccountList.get(i).get(1);
            workPlacesManagement.sendKeysFunction(element, value);
        }
    }

    @And("Click Work Places Management WebElement button")
    public void clickWorkPlacesManagementWebElementButton(DataTable dataTable) {
        List<String> buttonList = dataTable.asList(String.class);

        for (int i = 0; i < buttonList.size(); i++) {
            WebElement element = workPlacesManagement.getWebElement(buttonList.get(i));
            clickFunction(element);
        }
    }

    @And("Enter Facility WebElement List")
    public void enterFacilityWebElementList(DataTable dataTable) {
        List<List<String>> userAccountList = dataTable.asLists(String.class);

        for (int i = 0; i < userAccountList.size(); i++) {
            WebElement element = facility.getWebElement(userAccountList.get(i).get(0));
            String value = userAccountList.get(i).get(1);
            facility.sendKeysFunction(element, value);
        }
    }

    @And("Click Facility WebElement button")
    public void clickFacilityWebElementButton(DataTable dataTable) {
        List<String> buttonList = dataTable.asList(String.class);

        for (int i = 0; i < buttonList.size(); i++) {
            WebElement element = facility.getWebElement(buttonList.get(i));
            clickFunction(element);
        }
    }

    @And("Enter User Management WebElement List")
    public void enterUserManagementWebElementList(DataTable dataTable) {
        List<List<String>> userAccountList = dataTable.asLists(String.class);

        for (int i = 0; i < userAccountList.size(); i++) {
            WebElement element = userManagement.getWebElement(userAccountList.get(i).get(0));
            String value = userAccountList.get(i).get(1);
            userManagement.sendKeysFunction(element, value);
        }
    }

    @And("Click User Management WebElement button")
    public void clickUserManagementWebElementButton(DataTable dataTable) {
        List<String> buttonList = dataTable.asList(String.class);

        for (int i = 0; i < buttonList.size(); i++) {
            WebElement element = userManagement.getWebElement(buttonList.get(i));
            clickFunction(element);
        }
    }

    @And("Enter Technique Work Space WebElement List")
    public void enterTechniqueWorkSpaceWebElementList(DataTable dataTable) {
        List<List<String>> userAccountList = dataTable.asLists(String.class);

        for (int i = 0; i < userAccountList.size(); i++) {
            WebElement element = techniqueWorkSpace.getWebElement(userAccountList.get(i).get(0));
            String value = userAccountList.get(i).get(1);
            techniqueWorkSpace.sendKeysFunction(element, value);
        }
    }

    @And("Click Technique Work Space WebElement button")
    public void clickTechniqueWorkSpaceWebElementButton(DataTable dataTable) {
        List<String> buttonList = dataTable.asList(String.class);

        for (int i = 0; i < buttonList.size(); i++) {
            WebElement element = techniqueWorkSpace.getWebElement(buttonList.get(i));
            clickFunction(element);
        }
    }


    @When("Enter username and password and click signIn button")
    public void enterUsernameAndPasswordAndClickSignInButton() {
        home.sendKeysFunction(home.username, "user1");
        home.sendKeysFunction(home.password, "demo");
        home.clickFunction(home.signIn);
    }
}
