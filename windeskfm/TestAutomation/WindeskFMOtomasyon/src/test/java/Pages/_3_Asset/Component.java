package Pages._3_Asset;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class Component extends Parent {
    //https://tesisyonetimi.ifm.gov.tr/asset-components/?type=7869
    public Component() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//div[text()=\"Component\"]")
    public WebElement componentPage;

    @FindBy(xpath = "//h5[text()=\"Id: \"]\n")
    public WebElement id;

    @FindBy(xpath = "//h5[text()=\"Category\"]\n")
    public WebElement category;

    @FindBy(xpath = "//h3[text()=\"Description\"]\n")
    public WebElement description;


    @FindBy(xpath = "//button[@class=\"p-button p-button-icon-only p-highlight\"]\n")
    public WebElement viewSelected;

    @FindBy(xpath = "//div[contains(text(), \"Test\")]\n")
    public WebElement successfulSearch;

    @FindBy(xpath = "//button[@title=\"Advance Search\"]")
    public WebElement globalSearchButton;

    @FindBy(xpath = "//button[@data-pc-section=\"listbutton\"]")
    public WebElement listView;

    @FindBy(xpath = "//button[@data-pc-section=\"gridbutton\"]")
    public WebElement gridView;

    @FindBy(xpath = "//button[@title=\"Search\"]")
    public WebElement searchButton;

    @FindBy(xpath = "//button[@title=\"Reset Filter\"]")
    public WebElement textClear;

    @FindBy(xpath = "//button[@aria-label=\"Close\"]")
    public WebElement closeButton;

    @FindBy(xpath = "//input[@placeholder=\"Search\"]")
    public WebElement searchInput;

    @FindBy(xpath = "//p[text()=\"Component List\"]")
    public WebElement componentListButton;

    @FindBy(xpath = "//button[text()=\"Sample Maintenance Plan\"]")
    public WebElement sampleMaintenancePlanButton;




    @FindBy(xpath = "//button[text()=\"Documents\"]")
    public WebElement documentsButton;

    @FindBy(xpath = "//button[@title=\"Add Component\"]")
    public WebElement componentList;

    @FindBy(xpath = "(//div[@class=\"col-12 sm:col-6 lg:col-12 xl:col-2 p-2\"])[1]")
    public WebElement component;

    @FindBy(xpath = "//button[@class=\"p-button p-button-icon-only\"]")
    public WebElement listViewButton;

    @FindBy(xpath = "//button[@data-pc-section=\"gridbutton\"]")
    public WebElement gridViewButton;



    @FindBy(xpath = "//span[contains(@class,'pi-plus')]")
    public WebElement createComponent;
    @FindBy(xpath = "//span[@class='p-button-icon p-c pi pi-file-import']")
    public WebElement importBtn;
    @FindBy(xpath = "//span[@class='p-button-icon p-c pi pi-file-export']")
    public WebElement exportBtn;
    @FindBy(id = "//div[@class='p-dialog p-component p-dialog-default p-ripple-disabled p-dialog-enter-done']")
    public WebElement assetLibComponentAddItemForm;
    @FindBy(id = "ClientComponentFormNameInputText")
    public WebElement assetLibComponentAddItemFormName;
    @FindBy(id = "ClientComponentFormDescriptionInputText")
    public WebElement assetLibComponentAddItemFormDescription;
    @FindBy(css = "div[aria-label='Select Type']")
    public WebElement assetLibComponentAddItemFormType;
    @FindBy(css = "input[role='listbox']")
    public WebElement assetLibComponentAddItemFormSpace;

    @FindBy(css = "#ClientTypeFormTagChips>ul>li")
    public WebElement assetLibComponentAddItemFormTag;

    @FindBy(xpath = "//span[text()='Select Person']")
    public WebElement assetLibComponentAddItemFormCreatedBy;

    @FindBy(xpath = "//li[text()='windesk.fm@tvf.gov.tr']")
    public WebElement assetLibComponentAddItemFormCreatedByWindesk;

    @FindBy(xpath = "//li[text()='signum.test@signumtte.com']")
    public WebElement assetLibComponentAddItemFormCreatedBySignumtest;
    @FindBy(xpath = "//li[text()='serkan.cuhadar@signumtte.com']")
    public WebElement assetLibComponentAddItemFormCreatedBySerkanCuhadar;
    @FindBy(xpath = "//li[text()='sap@ifm_fm.com']")
    public WebElement assetLibComponentAddItemFormCreatedBySap;

    @FindBy(css="#ClientComponentFormSerialNoTitle+input")
    public WebElement assetLibComponentAddItemFormSerialNo;

    @FindBy(css="#ClientComponentFormInstallationDateBox>span>input")
    public WebElement assetLibComponentAddItemFormInstallationDate;

    @FindBy(css="#ClientComponentFormWarrantyStartDateBox>span>input")
    public WebElement assetLibComponentAddItemFormWarrantyDate;

    @FindBy(id = "ClientComponentFormTagNumberInputText")
    public WebElement assetLibComponentAddItemFormTagNumber;

    @FindBy(id = "ClientComponentFormAssetIdentifierInputText")
    public WebElement assetLibComponentAddItemFormAssetIdentifier;

    @FindBy(xpath = "//span[text()='Select Warranty Guarantor Parts']")
    public WebElement assetLibComponentAddItemFormSWGP;

    @FindBy(id = "ClientComponentFormWarrantyDurationPartsBox")
    public WebElement assetLibComponentAddItemFormWDParts;

    @FindBy(xpath = "//span[text()='Select Warranty Guarantor Labor']")
    public WebElement assetLibComponentAddItemFormSWGL;


    @FindBy(id = "ClientComponentFormWarrantyDurationLaborBox")
    public WebElement assetLibComponentAddItemFormWDLabor;

    @FindBy(xpath = "//span[text()='Select Warranty Duration Unit']")
    public WebElement assetLibComponentAddItemFormSWDUnit;


    //AddItemImages
    @FindBy(xpath = "(//*[@class='p-tabview-nav-link'])[2]")
    public WebElement assetLibComponentAddItemImagesBtn;

    @FindBy(xpath = "//*[@id=\"ClientComponentFormImagesBox\"]/div/div[1]/div/div[1]/span/span")
    public WebElement assetLibComponentAddItemImagesChooseBtn;
    @FindBy(xpath = "//*[@id=\"ClientComponentFormImagesBox\"]/div/div[1]/div/div[1]/button/span")
    public WebElement assetLibComponentAddItemImagesCancelBtn;

    //AddItemDocuments
    @FindBy(xpath = "(//*[@class='p-tabview-nav-link'])[3]")
    public WebElement assetLibComponentAddItemDocumentsBtn;

    @FindBy(xpath = "//*[@id=\"ClientComponentFormDocumentsBox\"]/div/div[1]/div/div[1]/span/span")
    public WebElement assetLibComponentAddItemDocumentsChooseBtn;

    @FindBy(xpath = "//*[@id=\"ClientComponentFormDocumentsBox\"]/div/div[1]/div/div[1]/button/span")
    public WebElement assetLibComponentAddItemDocumentsCancelBtn;

    @FindBy(id = "ClientComponentFormFooterAddBtn")
    public WebElement assetLibComponentAddItemFormAddBtn;

    @FindBy(id = "ClientComponentFormFooterAddCancelBtn")
    public WebElement assetLibComponentAddItemFormCancelBtn;

    @FindBy(id = "#SearchComponentsBox>div>button")
    public WebElement assetLibComponentAdvancedSearchBtn;

    @FindBy(xpath = "(//div[@class='formgrid grid']/div/div/div)[3]")
    public WebElement assetLibComponentRelationalSearchType;

    @FindBy(xpath = "(//div[@class='formgrid grid']/div/div/div)[6]")
    public WebElement assetLibComponentRelationalSearchLocation;

    @FindBy(xpath = "(//div[@class='formgrid grid']/div/div/div)[9]")
    public WebElement assetLibComponentRelationalSearchCreatedBy;

    @FindBy(xpath = "//span[@class='p-input-icon-left']/i//following-sibling::input")
    public WebElement assetLibComponentGlobalSearchBox;

    @FindBy(xpath = "(//span[@class='p-button-icon p-c pi pi-search'])[2]")
    public WebElement assetLibComponentGlobalSearchBtn;
    @FindBy(xpath = "//span[@class='p-button-icon p-c pi pi-filter-slash']")
    public WebElement assetLibComponentAdvancedClearBtn;

    @FindBy(xpath = "//*[@class='p-icon p-dialog-header-close-icon']")
    public WebElement assetLibComponentAdvancedCloseBtn;

    @FindBy(xpath = "(//i[contains(@class,'cursor-pointer')])[1]")
    public WebElement assetLibComponentEditDeleteButton;
    @FindBy(xpath = "//span[text()='Edit']")
    public WebElement assetLibComponentEditButton;
    @FindBy(xpath = "//span[text()='History']")
    public WebElement assetLibComponentHistoryButton;
    @FindBy(xpath = "//span[text()='Delete']")
    public WebElement assetLibComponentDeleteButton;
    @FindBy(xpath = "//span[text()='Yes']")
    public WebElement assetLibComponentDeleteYesButton;
    @FindBy(xpath = "//span[text()='No']")
    public WebElement assetLibComponentDeleteNoButton;

    public WebElement getWebElement(String element){
        switch (element){
            case "component":
                return component;
            case "componentPage":
                return componentPage;

            case "successfulSearch":
                return successfulSearch;


            case "globalSearchButton":
                return globalSearchButton;

            case "listView":
                return listView;

            case "gridView":
                return gridView;

            case "searchButton":
                return searchButton;

            case "textClear":
                return textClear;

            case "closeButton":
                return closeButton;

            case "searchInput":
                return searchInput;

            case "componentListButton":
                return componentListButton;

            case "sampleMaintenancePlanButton":
                return sampleMaintenancePlanButton;

            case "documentsButton":
                return documentsButton;

            case "componentList":
                return componentList;

            case "listViewButton":
                return listViewButton;

            case "gridViewButton":
                return gridViewButton;

            case "viewSelected":
                return viewSelected;

            case "id":
                return id;

            case "category":
                return category;

            case "description":
                return description;


        }
        return null;
    }

}
