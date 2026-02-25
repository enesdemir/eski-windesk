package Pages._10_SystemManagement;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class GroupList extends Parent {
    public GroupList() {
        PageFactory.initElements(GWD.getDriver(), this);
    }
    @FindBy(xpath = "//span[text()=\"Group List\"]")
    public WebElement groupListPage;

    @FindBy(xpath = "//button[@title=\"Add Group\"]")
    public WebElement addButton;

    @FindBy(xpath = "//input[@name=\"name\"]")
    public WebElement nameInput;

    @FindBy(xpath = "//button[@aria-label=\"Cancel\"]")
    public WebElement cancelButton;

    @FindBy(xpath = "//button[@aria-label=\"Add\"]")
    public WebElement submitButton;

    @FindBy(xpath = "//button[@aria-label=\"Close\"]")
    public WebElement closeButton;

    @FindBy(xpath = "(//i[contains(@class, \"three-dots\")])[1]")
    public WebElement threeDots;

    @FindBy(xpath = "//span[text()=\"Edit\"]")
    public WebElement editButton;

    @FindBy(xpath = "//button[@aria-label=\"Save\"]")
    public WebElement saveButton;

    @FindBy(xpath = "//span[text()=\"Delete\"]")
    public WebElement deleteButton;

    @FindBy(xpath = "//button[@aria-label=\"Yes\"]")
    public WebElement yes;

    @FindBy(xpath = "//button[@aria-label=\"No\"]")
    public WebElement no;


    @FindBy(xpath = "//button[@title=\"Advance Search\"]")
    public WebElement globalSearchButton;

    @FindBy(xpath = "//button[@title=\"Search\"]")
    public WebElement searchButton;

    @FindBy(xpath = "//button[@title=\"Reset Filter\"]")
    public WebElement textClear;

    @FindBy(xpath = "//input[@placeholder=\"Search\"]")
    public WebElement searchInput;

    @FindBy(xpath = "//button[@title=\"Import\"]")
    public WebElement importButton;

    @FindBy(xpath = "//button[@title=\"Export\"]")
    public WebElement exportButton;
    @FindBy(xpath = "(//p[text()=\"This field is required\"])[1]")
    public WebElement requiredMessage;

    @FindBy(xpath = "//span[text()=\"Successful\"]")
    public WebElement successMessage;


    public WebElement getWebElement(String element) {
        switch (element) {
            case "requiredMessage":
                return requiredMessage;
            case "successMessage":
                return successMessage;
            case "groupListPage":
                return groupListPage;
            case "addButton":
                return addButton;
            case "nameInput":
                return nameInput;
            case "cancelButton":
                return cancelButton;
            case "submitButton":
                return submitButton;
            case "closeButton":
                return closeButton;
            case "threeDots":
                return threeDots;
            case "editButton":
                return editButton;
            case "saveButton":
                return saveButton;
            case "deleteButton":
                return deleteButton;
            case "yes":
                return yes;
            case "no":
                return no;
            case "globalSearchButton":
                return globalSearchButton;
            case "searchButton":
                return searchButton;
            case "textClear":
                return textClear;
            case "searchInput":
                return searchInput;
            case "importButton":
                return importButton;
            case "exportButton":
                return exportButton;

        }
        return null;
    }

}
