package Pages._3_Asset;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class AssetComponents extends Parent {
    public AssetComponents() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//button[@title=\"Import\"]")
    public WebElement importButton;

    @FindBy(id = "SelectBuildingsDropdown")
    public WebElement selectBuildingsDropdown;

    @FindBy(xpath = "(//li[@class=\"p-dropdown-item\"])[1]")
    public WebElement selectBuildingsOption;

    @FindBy(xpath = "//span[text()=\"Select File\"]")
    public WebElement selectFileButton;

    @FindBy(xpath = "//button[@aria-label=\"Upload\"]")
    public WebElement uploadButton;

    @FindBy(id = "ClientComponentFormFooterAddCancelBtn")
    public WebElement cancelButton;

    @FindBy(xpath = "//button[@title=\"Export\"]")
    public WebElement exportButton;

    @FindBy(id = "SelectTypeMultiSelect")
    public WebElement selectTypeDropdown;

    @FindBy(xpath = "(//div[@class=\"p-checkbox p-component\"])[1]")
    public WebElement selectTypeOption;

    @FindBy(xpath = "//button[@aria-label=\"Export\"]")
    public WebElement submitExportButton;

    @FindBy(xpath = "//button[@title='Add Component']")
    public WebElement addButton;

    //Add Component Form

    @FindBy(id = "ClientComponentFormDescriptionInputText")
    public WebElement descriptionInput;

    @FindBy(xpath = "//div[@aria-label=\"Select Type\"]")
    public WebElement typesDropdown;


    @FindBy(xpath = "(//li[@class=\"p-dropdown-item\"])[1]")
    public WebElement typesOption;

    @FindBy(xpath = "//div[@class=\"p-treeselect-trigger\"][1]")
    public WebElement locationDropdown;

    @FindBy(xpath = "(//div[@class='p-treenode-content p-treenode-selectable'])[2]")
    public WebElement locationOption;

    @FindBy(xpath = "//div[@aria-label=\"Select Person\"]")
    public WebElement createdByDropdown;

    @FindBy(xpath = "(//li[@class=\"p-dropdown-item\"])[1]")
    public WebElement createdByOption;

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

    @FindBy(xpath = "(//span[text()=\"Choose\"])[2]")
    public WebElement chooseDocuments;

    @FindBy(xpath = "(//button[@aria-label=\"Cancel\"])[2]")
    public WebElement cancelDocuments;


    @FindBy(xpath = "//span[contains(@class, \"ellipsis\")]")
    public WebElement moreColumnsButton;

    @FindBy(id = "HeaderMultiSelect")
    public WebElement selectColumnDropdown;

    @FindBy(xpath = "(//li[@class=\"p-multiselect-item\"])[1]\n")
    public WebElement columnOption;

    @FindBy(xpath = "(//span[@class=\"p-column-title\"])[9]")
    public WebElement columnAdded;

    @FindBy(xpath = "(//i[contains(@class, \"three-dots\")])[1]")
    public WebElement threeDots;

    @FindBy(xpath = "//div[@class=\"p-treeselect-trigger\"]")
    public WebElement spaceDropdown;

    @FindBy(xpath = "(//button[@aria-label=\"Expand\"])[2]")
    public WebElement oto1;

    @FindBy(xpath = "(//div[@class=\"p-treenode-content p-treenode-selectable\"])[3]")
    public WebElement spaceOption;

    @FindBy(xpath = "//span[text()=\"Successful\"]")
    public WebElement successMessage;

    @FindBy(xpath = "//span[text()='Delete']")
    public WebElement deleteButton;
    @FindBy(xpath = "//span[text()='Yes']")
    public WebElement yes;
    @FindBy(xpath = "//span[text()='No']")
    public WebElement no;


    @FindBy(xpath = "//button[@aria-label='First Page']")
    public WebElement AssetComponentsFirstPageBtn;

    @FindBy(xpath = "//button[@aria-label='Previous Page']")
    public WebElement AssetComponentsPreviousPageBtn;

    @FindBy(xpath = "//button[@aria-label='Next Page']")
    public WebElement AssetComponentsNextPageBtn;

    @FindBy(xpath = "//button[@aria-label='Last Page']")
    public WebElement AssetComponentsLastPageBtn;

    @FindBy(xpath = "//div[@aria-label='Choose']")
    public WebElement AssetComponentsPageDropdown;

    @FindBy(xpath = "//li[@aria-label='10']")
    public WebElement AssetComponentsPage10;

    @FindBy(xpath = "//li[@aria-label='25']")
    public WebElement AssetComponentsPage25;

    @FindBy(xpath = "//li[@aria-label='50']")
    public WebElement AssetComponentsPage50;

    public WebElement getWebElement(String element) {
        switch (element) {
            case "importButton":
                return importButton;

            case "selectBuildingsDropdown":
                return selectBuildingsDropdown;

            case "selectBuildingsOption":
                return selectBuildingsOption;

            case "selectFileButton":
                return selectFileButton;

            case "uploadButton":
                return uploadButton;

            case "cancelButton":
                return cancelButton;

            case "exportButton":
                return exportButton;

            case "selectTypeDropdown":
                return selectTypeDropdown;

            case "selectTypeOption":
                return selectTypeOption;

            case "submitExportButton":
                return submitExportButton;

            case "addButton":
                return addButton;

            case "descriptionInput":
                return descriptionInput;

            case "typesDropdown":
                return typesDropdown;

            case "locationDropdown":
                return locationDropdown;

            case "oto1":
                return oto1;

            case "locationOption":
                return locationOption;

            case "createdByDropdown":
                return createdByDropdown;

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

            case "moreColumnsButton":
                return moreColumnsButton;

            case "selectColumnDropdown":
                return selectColumnDropdown;

            case "columnOption":
                return columnOption;

            case "columnAdded":
                return columnAdded;

            case "threeDots":
                return threeDots;

            case "typesOption":
                return typesOption;

            case "createdByOption":
                return createdByOption;

            case "spaceOption":
                return spaceOption;

            case "spaceDropdown":
                return spaceDropdown;

            case "successMessage":
                return successMessage;

            case "deleteButton":
                return deleteButton;
            case "yes":
                return yes;
            case "no":
                return no;



        }
        return null;
    }

}
