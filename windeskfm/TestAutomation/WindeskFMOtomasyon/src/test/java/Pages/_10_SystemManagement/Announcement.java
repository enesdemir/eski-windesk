package Pages._10_SystemManagement;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class Announcement extends Parent {
    public Announcement() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//*[@class='p-button p-component p-button-rounded mr-2 p-button-primary p-button-icon-only']/span[1]")
    public WebElement addAnnouncementBtn;

    //Add Announcement Form
    @FindBy(id = "ClientComponentFormNameInputText")
    public WebElement addAnnouncementFormTitle;

    @FindBy(id = "ClientComponentFormDescriptionInputText")
    public WebElement addAnnouncementFormDescription;

    @FindBy(xpath = "//*[@id='ClientComponentFormInstallationDateBox']/span")
    public WebElement addAnnouncementFormStartDate;

    @FindBy(xpath = "//*[@id='ClientComponentFormWarrantyStartDateBox']/span")
    public WebElement addAnnouncementFormEndDate;

    @FindBy(xpath = "//*[@class='p-multiselect-trigger']")
    public WebElement addAnnouncementFormIntegrationServiceDropDown;

    @FindBy(xpath = "//*[@class='p-button p-component p-highlight']/span/font/font")
    public WebElement addAnnouncementFormActiveBtn;

    @FindBy(xpath = "//*[@class='p-button p-component']/span/font/font[text()='Pasif']")
    public WebElement addAnnouncementFormPassiveBtn;

    @FindBy(xpath = "//*[@class='p-button-icon p-c pi pi-check']")
    public WebElement addAnnouncementFormSubmitBtn;

    @FindBy(xpath = "//*[@class='p-icon p-dialog-header-close-icon']")
    public WebElement addAnnouncementFormCancelBtn;

    // Announcement Page
    @FindBy(xpath = "//*[@class='p-column-header-content']/span[text()='Title']")
    public WebElement AnnouncementTitle;

    @FindBy(xpath = "//*[@class='p-column-header-content']/span[text()='Description']")
    public WebElement AnnouncementDescription;

    @FindBy(xpath = "//*[@class='p-column-header-content']/span[text()='Start Date']")
    public WebElement AnnouncementStartDate;

    @FindBy(xpath = "//*[@class='p-column-header-content']/span[text()='End Date']")
    public WebElement AnnouncementEndDate;

    //@FindBy(xpath = "") public WebElement AnnouncementPage10;
    //@FindBy(xpath = "") public WebElement AnnouncementPage25;
    //@FindBy(xpath = "") public WebElement AnnouncementPage50;

    public WebElement getWebElement(String element) {
        switch (element) {
            case "addAnnouncementBtn":
                return this.addAnnouncementBtn;
            case "addAnnouncementFormTitle":
                return this.addAnnouncementFormTitle;
            case "addAnnouncementFormDescription":
                return this.addAnnouncementFormDescription;
            case "addAnnouncementFormStartDate":
                return this.addAnnouncementFormStartDate;
            case "addAnnouncementFormEndDate":
                return this.addAnnouncementFormEndDate;
            case "addAnnouncementFormIntegrationServiceDropDown":
                return this.addAnnouncementFormIntegrationServiceDropDown;
            case "addAnnouncementFormActiveBtn":
                return this.addAnnouncementFormActiveBtn;
            case "addAnnouncementFormPassiveBtn":
                return this.addAnnouncementFormPassiveBtn;
            case "addAnnouncementFormSubmitBtn":
                return this.addAnnouncementFormSubmitBtn;
            case "addAnnouncementFormCancelBtn":
                return this.addAnnouncementFormCancelBtn;
            case "AnnouncementTitle":
                return this.AnnouncementTitle;
            case "AnnouncementDescription":
                return this.AnnouncementDescription;
            case "AnnouncementStartDate":
                return this.AnnouncementStartDate;
            case "AnnouncementEndDate":
                return this.AnnouncementEndDate;
        }
        return null;
    }

}

