package Pages._10_SystemManagement;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class UserList extends Parent {
    public UserList() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//span[text()='User List']")
    public WebElement userListPage;

    @FindBy(xpath = "//button[@title='Add User']")
    public WebElement addButton;
    //Add User Form
    @FindBy(xpath = "//input[@name='username']")
    public WebElement usernameInput;
    @FindBy(xpath = "//input[@name='firstName']")
    public WebElement nameInput;
    @FindBy(xpath = "//input[@name='lastName']")
    public WebElement surnameInput;
    @FindBy(xpath = "//input[@name='email']")
    public WebElement emailInput;
    @FindBy(xpath = "//input[@name='company']")
    public WebElement companyInput;
    @FindBy(xpath = "//input[@name='department']")
    public WebElement departmentInput;
    @FindBy(xpath = "//input[@name='jobTitle']")
    public WebElement jobTitleInput;
    @FindBy(xpath = "//input[@name='tag']")
    public WebElement tagInput;
    @FindBy(xpath = "//span[text()='Select a City']")
    public WebElement timeZoneDropdown;

    @FindBy(xpath = "//li[text()=\"(UTC-12:00) International Date Line West\"]")
    public WebElement timeZoneOption;

    @FindBy(xpath = "//span[text()='Select a Language']")
    public WebElement languageDropdown;

    @FindBy(xpath = "//li[text()=\"English\"]")
    public WebElement languageOption;

    @FindBy(xpath = "//div[@aria-label=\"Select a Page\"]")
    public WebElement landingPageDropdown;

    @FindBy(xpath = "//li[text()=\"Dashboard\"]")
    public WebElement landingPageOption;

    @FindBy(xpath = "//div[@aria-label=\"Select Type\"]")
    public WebElement accessTypeDropdown;

    @FindBy(xpath = "//li[text()=\"Default (Both)\"]")
    public WebElement accessTypeOption;

    @FindBy(xpath = "//div[@aria-label=\"Select a Date Format\"]")
    public WebElement dateFormatDropdown;

    @FindBy(xpath = "//li[text()=\"Day / Month / Year\"]")
    public WebElement dateFormatOption;


    @FindBy(xpath = "//span[text()=\"General\"]")
    public WebElement generalSection;


    @FindBy(xpath = "//span[text()=\"Password\"]")
    public WebElement passwordSection;

    @FindBy(id = "editUserPassword")
    public WebElement passwordInput;

    @FindBy(id = "confirmPassword")
    public WebElement confirmPasswordInput;

    @FindBy(xpath = "//button[@title=\"Submit\"]")
    public WebElement submitButton;

    @FindBy(xpath = "(//p[text()=\"This field is required\"])[1]")
    public WebElement requiredMessage;

    @FindBy(xpath = "//span[text()=\"Successful\"]")
    public WebElement successMessage;

    @FindBy(xpath = "//button[@title=\"Advance Search\"]")
    public WebElement globalSearchButton;

    @FindBy(xpath = "//input[@placeholder=\"Search\"]")
    public WebElement searchInput;

    @FindBy(xpath = "//button[@title=\"Search\"]")
    public WebElement searchButton;

    @FindBy(xpath = "//button[@title=\"Reset Filter\"]")
    public WebElement textClear;

    @FindBy(xpath = "//button[@aria-label=\"Close\"]")
    public WebElement closeButton;

    @FindBy(xpath = "(//i[contains(@class, \"three-dots\")])[1]")
    public WebElement threeDots;

    @FindBy(xpath = "//span[text()=\"Edit\"]")
    public WebElement editButton;


    public WebElement getWebElement(String element) {
        switch (element) {
            case "userListPage":
                return userListPage;
            case "addButton":
                return addButton;
            case "usernameInput":
                return usernameInput;
            case "nameInput":
                return nameInput;
            case "surnameInput":
                return surnameInput;
            case "emailInput":
                return emailInput;
            case "companyInput":
                return companyInput;
            case "departmentInput":
                return departmentInput;
            case "jobTitleInput":
                return jobTitleInput;
            case "tagInput":
                return tagInput;
            case "timeZoneDropdown":
                return timeZoneDropdown;
            case "timeZoneOption":
                return timeZoneOption;
            case "languageDropdown":
                return languageDropdown;
            case "languageOption":
                return languageOption;

            case "dateFormatDropdown":
                return dateFormatDropdown;
            case "dateFormatOption":
                return dateFormatOption;

            case "generalSection":
                return generalSection;
            case "passwordSection":
                return passwordSection;
            case "passwordInput":
                return passwordInput;
            case "confirmPasswordInput":
                return confirmPasswordInput;

            case "submitButton":
                return submitButton;
            case "landingPageDropdown":
                return landingPageDropdown;
            case "landingPageOption":
                return landingPageOption;
            case "accessTypeDropdown":
                return accessTypeDropdown;
            case "accessTypeOption":
                return accessTypeOption;

            case "requiredMessage":
                return requiredMessage;
            case "successMessage":
                return successMessage;

            case "globalSearchButton":
                return globalSearchButton;

            case "searchInput":
                return searchInput;

            case "searchButton":
                return searchButton;

            case "textClear":
                return textClear;
            case "closeButton":
                return closeButton;
            case "threeDots":
                return threeDots;

            case "editButton":
                return editButton;




        }
        return null;
    }

}