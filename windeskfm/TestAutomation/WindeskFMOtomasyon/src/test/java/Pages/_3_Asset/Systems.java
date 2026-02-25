package Pages._3_Asset;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class Systems extends Parent {
    public Systems() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//span[text()=\"Systems\"]")
    public WebElement systemsPage;

    @FindBy(xpath = "//input[@placeholder=\"Search\"]")
    public WebElement newSystem;

    @FindBy(xpath = "//button[@aria-label=\"Add Item\"]")
    public WebElement addButton;

    @FindBy(id = "ClientSystemFormNameInputText")
    public WebElement nameInput;

    @FindBy(xpath = "//div[@class=\"p-treeselect-trigger\"]\n")
    public WebElement categoryDropdown;

    @FindBy(xpath = "(//span[@class=\"p-treenode-label\"])[1]")
    public WebElement categoryOption;

    @FindBy(xpath = "//span[text()=\"Select Person\"]")
    public WebElement createdByDropdown;

    @FindBy(xpath = "(//li[@class=\"p-dropdown-item\"])[1]")
    public WebElement createdByOption;


    @FindBy(xpath = "(//p[text()=\"This field is required\"])[1]")
    public WebElement requiredMessage;

    @FindBy(xpath = "//span[text()=\"Successful\"]")
    public WebElement successMessage;

    @FindBy(xpath = "(//button[@aria-label=\"Delete\"])[1]")
    public WebElement deleteButton;

    @FindBy(xpath = "//span[text()=\"Yes\"]")
    public WebElement yes;

    @FindBy(xpath = "//span[text()=\"No\"]")
    public WebElement no;

    @FindBy(xpath = "(//button[@aria-label=\"Edit Item\"])[1]")
    public WebElement editButton;




    @FindBy(xpath = "//button[@aria-label=\"Add\"]")
    public WebElement submitButton;

    @FindBy(xpath = "//button[@aria-label=\"Close\"]")
    public WebElement closeButton;

    @FindBy(xpath = "//span[text()=\"Images\"]")
    public WebElement imagesTab;

    @FindBy(xpath = "(//span[text()=\"Choose\"])[1]")
    public WebElement chooseImages;

    @FindBy(xpath = "(//button[@aria-label=\"Cancel\"])[1]")
    public WebElement cancelImages;

    @FindBy(xpath = "//span[text()=\"Documents\"]")
    public WebElement documentsTab;

    @FindBy(xpath = "(//span[text()=\"Choose\"])[1]")
    public WebElement chooseDocuments;

    @FindBy(xpath = "(//button[@aria-label=\"Cancel\"])[2]")
    public WebElement cancelDocuments;


    @FindBy(xpath = "//button[@aria-label=\"Save\"]")
    public WebElement saveButton;

    @FindBy(xpath = "//button[@title=\"Import\"]")
    public WebElement importButton;

    @FindBy(xpath = "//span[text()=\"Select File\"]")
    public WebElement selectFileButton;

    @FindBy(xpath = "//button[@aria-label=\"Upload\"]")
    public WebElement uploadButton;

    @FindBy(xpath = "//button[@aria-label=\"Cancel\"]")
    public WebElement cancelButton;

    @FindBy(xpath = "//button[@title=\"Export\"]")
    public WebElement exportButton;

    @FindBy(xpath = "//div[@class=\"p-treeselect-trigger\"]")
    public WebElement selectSystemsDropdown;

    @FindBy(xpath = "(//span[@class=\"p-treenode-label\"])[1]")
    public WebElement selectSystemsOption;

    @FindBy(xpath = "//button[@aria-label=\"Export\"]")
    public WebElement submitExportButton;




    public WebElement getWebElement(String element) {
        switch (element) {
            case "systemsPage":
                return systemsPage;
            case "newSystem":
                return newSystem;
            case "addButton":
                return addButton;
            case "nameInput":
                return nameInput;
            case "categoryDropdown":
                return categoryDropdown;
            case "categoryOption":
                return categoryOption;
            case "createdByDropdown":
                return createdByDropdown;
            case "createdByOption":
                return createdByOption;
            case "requiredMessage":
                return requiredMessage;
            case "successMessage":
                return successMessage;
            case "deleteButton":
                return deleteButton;
            case "yes":
                return yes;
            case "no":
                return no;
            case "editButton":
                return editButton;
            case "submitButton":
                return submitButton;
            case "closeButton":
                return closeButton;
            case "imagesTab":
                return imagesTab;
            case "chooseImages":
                return chooseImages;
            case "cancelImages":
                return cancelImages;
            case "documentsTab":
                return documentsTab;
            case "chooseDocuments":
                return chooseDocuments;
            case "cancelDocuments":
                return cancelDocuments;
            case "saveButton":
                return saveButton;
            case "importButton":
                return importButton;
            case "selectFileButton":
                return selectFileButton;
            case "uploadButton":
                return uploadButton;
            case "cancelButton":
                return cancelButton;
            case "exportButton":
                return exportButton;
            case "selectSystemsDropdown":
                return selectSystemsDropdown;
            case "selectSystemsOption":
                return selectSystemsOption;
            case "submitExportButton":
                return submitExportButton;
        }
        return null;
    }


}























