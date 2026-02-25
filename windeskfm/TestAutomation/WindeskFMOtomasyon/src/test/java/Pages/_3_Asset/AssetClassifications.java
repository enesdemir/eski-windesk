package Pages._3_Asset;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class AssetClassifications extends Parent {
    public AssetClassifications() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//*[@class='p-toolbar-group-end p-toolbar-group-right']/button")
    public WebElement AssetClassificationsImportOptionsBtn;

    @FindBy(xpath = "//*[@class='p-menuitem-text'][text()='Upload File With Code']")
    public WebElement ImportOptionsUploadFileWithCode;

    @FindBy(xpath = "//*[@class='p-menuitem-text'][text()='Upload File With Code One Level']")
    public WebElement ImportOptionsUploadFileWithCodeOneLevel;

    @FindBy(xpath = "//*[@class='p-menuitem-text'][text()='Upload File Without Code']")
    public WebElement ImportOptionsUploadFileWithoutCode;

    @FindBy(xpath = "//*[@class='p-menuitem-text'][text()='Check File']")
    public WebElement ImportOptionsCheckFile;

    @FindBy(xpath = "//*[@class='p-tree-filter-container']/input")
    public WebElement AssetClassificationsSearchBox;

    @FindBy(xpath = "//*[@class='p-treenode-content p-highlight-contextmenu']/button")
    public WebElement IFMclassificationsExpandBtn;

    @FindBy(xpath = "/html/body/div[3]/ul/li/a/span[2]")
    public WebElement IFMclassificationsAddItemBtn;

    @FindBy(xpath = "(//input[@class='p-inputtext p-component required required'])[1]")
    public WebElement IFMclassificationsAddNewItemFormCode;

    @FindBy(xpath = "(//input[@class='p-inputtext p-component required required'])[2]")
    public WebElement IFMclassificationsAddNewItemFormName;

    @FindBy(xpath = "//input[@class='p-inputtext p-component'][@name='description']")
    public WebElement IFMclassificationsAddNewItemFormDescription;

    @FindBy(css = ".p-chips-input-token>input")
    public WebElement IFMclassificationsAddNewItemFormTag;

    @FindBy(xpath = "//span[@class='p-button-label p-c'][text()='Cancel']")
    public WebElement IFMclassificationsAddNewItemFormCancelBtn;

    @FindBy(xpath = "//span[@class='p-button-label p-c'][text()='Add']")
    public WebElement IFMclassificationsAddNewItemFormAddBtn;

    public WebElement getWebElement(String element) {
        switch (element) {
            case "AssetClassificationsImportOptionsBtn":
                return this.AssetClassificationsImportOptionsBtn;
            case "ImportOptionsUploadFileWithCode":
                return this.ImportOptionsUploadFileWithCode;
            case "ImportOptionsUploadFileWithCodeOneLevel":
                return this.ImportOptionsUploadFileWithCodeOneLevel;
            case "ImportOptionsUploadFileWithoutCode":
                return this.ImportOptionsUploadFileWithoutCode;
            case "ImportOptionsCheckFile":
                return this.ImportOptionsCheckFile;
            case "AssetClassificationsSearchBox":
                return this.AssetClassificationsSearchBox;
            case "IFMclassificationsExpandBtn":
                return this.IFMclassificationsExpandBtn;
            case "IFMclassificationsAddItemBtn":
                return this.IFMclassificationsAddItemBtn;
            case "IFMclassificationsAddNewItemFormCode":
                return this.IFMclassificationsAddNewItemFormCode;
            case "IFMclassificationsAddNewItemFormName":
                return this.IFMclassificationsAddNewItemFormName;
            case "IFMclassificationsAddNewItemFormDescription":
                return this.IFMclassificationsAddNewItemFormDescription;
            case "IFMclassificationsAddNewItemFormTag":
                return this.IFMclassificationsAddNewItemFormTag;
            case "IFMclassificationsAddNewItemFormCancelBtn":
                return this.IFMclassificationsAddNewItemFormCancelBtn;
            case "IFMclassificationsAddNewItemFormAddBtn":
                return this.IFMclassificationsAddNewItemFormAddBtn;

        }
        return null;
    }

}
