package Pages._3_Asset;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class SystemComponent extends Parent {
    public SystemComponent() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//span[text()=\"System Component\"]")
    public WebElement systemComponentPage;

    @FindBy(xpath = "//div[@class=\"p-treeselect-trigger\"]")
    public WebElement selectSystemsDropdown;

    @FindBy(xpath = "(//div[@class=\"p-treenode-content System p-treenode-selectable\"])[1]")
    public WebElement selectSystemsOption;


    @FindBy(xpath = "//button[@title=\"Advance Search\"]")
    public WebElement globalSearchButton;

    @FindBy(xpath = "//button[@aria-label=\"Clear\"]")
    public WebElement clearButton;

    @FindBy(xpath = "//button[@title=\"Search\"]")
    public WebElement searchButton;


    @FindBy(xpath = "//button[@title=\"Reset Filter\"]")
    public WebElement textClear;


    @FindBy(xpath = "//input[@placeholder=\"Search\"]")
    public WebElement searchInput;


    @FindBy(xpath = "//div[@class=\"p-treeselect-filter-container\"]")
    public WebElement searchSystemsInput;

    @FindBy(xpath = "//span[text()=\"Add Type Or Component To System\"]\n")
    public WebElement addTypeOrComponentDropdown;

    @FindBy(xpath = "//li[@aria-label=\"Add Type\"]")
    public WebElement addTypeOption;

    @FindBy(xpath = "//li[@aria-label=\"Add Component\"]")
    public WebElement addComponentOption;

    @FindBy(xpath = "//button[@title=\"Add Type\"]")
    public WebElement addTypeButton;

    @FindBy(xpath = "(//tr[@class=\"p-selectable-row\"])[1]\n")
    public WebElement typeSelection;

    @FindBy(xpath = "//button[@title=\"Add Component\"]")
    public WebElement addComponentButton;

    @FindBy(xpath = "(//tr[@class=\"p-selectable-row\"])[1]\n")
    public WebElement componentSelection;

    @FindBy(xpath = "//button[@aria-label=\"Add\"]\n")
    public WebElement submitButton;

    @FindBy(xpath = "//span[text()=\"Successful\"]")
    public WebElement successMessage;

    @FindBy(xpath = "//span[text()='Cancel']")
    public WebElement cancelButton;

    @FindBy(xpath = "(//button[@aria-label='Close'])[1]")
    public WebElement closeButton;

    //Add Type Form

    @FindBy(id = "ClientTypeFormCategoryBox")
    public WebElement categoryDropdown;

    @FindBy(id = "ClientTypeFormTypeCategoryBox")
    public WebElement typeCategoryDropdown;

    @FindBy(id = "ClientTypeFormSuperSetBox")
    public WebElement superSetDropdown;

    @FindBy(id = "ClientTypeFormAssetTypeBox")
    public WebElement assetTypeDropdown;


    @FindBy(id = "ClientTypeFormCreatedByBox")
    public WebElement createdByDropdown;

    @FindBy(id = "ClientTypeFormManufacturerBox")
    public WebElement manufacturerDropdown;

    @FindBy(id = "ClientTypeFormBrandBox")
    public WebElement brandDropdown;

    @FindBy(id = "ClientTypeFormModelNumberInputText")
    public WebElement modelNumberInput;

    @FindBy(id = "ClientTypeFormWarrantyGuarantorPartsBox")
    public WebElement warrantyGuarantorPartsDropdown;

    @FindBy(id = "ClientTypeFormWarrantyDurationPartsInputText")
    public WebElement warrantyGuarantorPartsInput;

    @FindBy(id = "ClientTypeFormWarrantyGuarantorLabor")
    public WebElement warrantyGuarantorLaborDropdown;

    @FindBy(id = "ClientTypeFormWarrantyDurationLaborInputText")
    public WebElement warrantyGuarantorLaborInput;

    @FindBy(id = "ClientTypeFormSelectWarrantyDurationUnitBox")
    public WebElement warrantyDurationUnitDropdown;

    @FindBy(id = "ClientTypeFormSelectMeasurementUnitBox")
    public WebElement measurementUnitDropdown;

    @FindBy(id = "ClientTypeFormSelectDurationUnitBox")
    public WebElement durationUnitDropdown;

    @FindBy(id = "ClientTypeFormModelReferenceInputText")
    public WebElement modelReferenceInput;



    @FindBy(xpath = "(//i[@class='pi pi-ellipsis-h cursor-pointer three-dots text-0'])[1]")
    public WebElement threeDots;

    @FindBy(xpath = "//span[text()=\"Show Details\"]")
    public WebElement showDetailsButton;

    @FindBy(xpath = "//div[@class=\"p-listbox-filter-container\"]")
    public WebElement showDetailsOpened;

    @FindBy(xpath="//div[@aria-label='Choose']")
    public WebElement pageDropdown;

    @FindBy(xpath="//li[@aria-label='10']")
    public WebElement tenPerPage;

    @FindBy(xpath="//li[@aria-label='25']")
    public WebElement twentyFivePerPage;

    @FindBy(xpath="//li[@aria-label='50']")
    public WebElement fiftyPerPage;


    @FindBy(xpath="//button[@class=\"p-button p-component ml-6 p-button-rounded p-button-secondary p-button-text p-button-icon-only\"]")
    public WebElement moreColumnsButton;

    @FindBy(xpath = "//div[@class=\"p-multiselect-trigger\"]")
    public WebElement selectColumnDropdown;

    @FindBy(xpath = "(//li[@class=\"p-multiselect-item\"])[1]\n")
    public WebElement serialNumberCheckbox;

    @FindBy(xpath = "(//li[@class=\"p-multiselect-item\"])[2]\n")
    public WebElement updatedAtCheckbox;

    @FindBy(xpath = "//span[text()=\"Updated At\"]")
    public WebElement updatedAtColumn;

    @FindBy(xpath = "(//li[@class=\"p-multiselect-item\"])[3]\n")
    public WebElement barcodeCheckbox;

    @FindBy(xpath = "//span[text()=\"Barcode\"]")
    public WebElement barcodeColumn;


    @FindBy(xpath = "//span[text()=\"Serial Number\"]\n")
    public WebElement serialNumberColumn;

    @FindBy(xpath = "//span[text()=\"10\"]")
    public WebElement tenDisplayed;

    @FindBy(xpath = "//span[text()=\"25\"]")
    public WebElement twentyFiveDisplayed;

    @FindBy(xpath = "//span[text()=\"50\"]")
    public WebElement fiftyDisplayed;

    @FindBy(xpath = "//input[@class=\"p-inputtext p-component required required\"]")
    public WebElement descriptionInput;

    @FindBy(xpath = "//span[text()=\"Delete\"]")
    public WebElement deleteButton;

    @FindBy(xpath = "//button[@aria-label=\"Yes\"]")
    public WebElement yes;

    @FindBy(xpath = "//button[@aria-label=\"No\"]")
    public WebElement no;


    public WebElement getWebElement(String element) {
        switch (element) {
            case "selectSystemsDropdown":
                return selectSystemsDropdown;
            case "selectSystemsOption":
                return selectSystemsOption;
            case "systemComponentPage":
                return systemComponentPage;
            case "globalSearchButton":
                return globalSearchButton;
            case "clearButton":
                return clearButton;
            case "searchButton":
                return searchButton;
            case "textClear":
                return textClear;
            case "searchInput":
                return searchInput;
            case "searchSystemsInput":
                return searchSystemsInput;
            case "addTypeOrComponentDropdown":
                return addTypeOrComponentDropdown;
            case "addTypeOption":
                return addTypeOption;
            case "addComponentOption":
                return addComponentOption;
            case "addTypeButton":
                return addTypeButton;
            case "typeSelection":
                return typeSelection;
            case "submitButton":
                return submitButton;
            case "successMessage":
                return successMessage;
            case "cancelButton":
                return cancelButton;
            case "closeButton":
                return closeButton;
            case "addComponentButton":
                return addComponentButton;
            case "componentSelection":
                return componentSelection;
            case "categoryDropdown":
                return categoryDropdown;
            case "typeCategoryDropdown":
                return typeCategoryDropdown;
            case "superSetDropdown":
                return superSetDropdown;
            case "assetTypeDropdown":
                return assetTypeDropdown;
            case "createdByDropdown":
                return createdByDropdown;
            case "manufacturerDropdown":
                return manufacturerDropdown;
            case "brandDropdown":
                return brandDropdown;
            case "modelNumberInput":
                return modelNumberInput;
            case "warrantyGuarantorPartsDropdown":
                return warrantyGuarantorPartsDropdown;
            case "warrantyGuarantorPartsInput":
                return warrantyGuarantorPartsInput;
            case "warrantyGuarantorLaborDropdown":
                return warrantyGuarantorLaborDropdown;
            case "warrantyGuarantorLaborInput":
                return warrantyGuarantorLaborInput;
            case "warrantyDurationUnitDropdown":
                return warrantyDurationUnitDropdown;
            case "measurementUnitDropdown":
                return measurementUnitDropdown;
            case "durationUnitDropdown":
                return durationUnitDropdown;
            case "modelReferenceInput":
                return modelReferenceInput;
            case "threeDots":
                return threeDots;
            case "showDetailsButton":
                return showDetailsButton;
            case "showDetailsOpened":
                return showDetailsOpened;
            case "yes":
                return yes;
            case "pageDropdown":
                return pageDropdown;
            case "tenPerPage":
                return tenPerPage;
            case "twentyFivePerPage":
                return twentyFivePerPage;
            case "fiftyPerPage":
                return fiftyPerPage;
            case "moreColumnsButton":
                return moreColumnsButton;
            case "selectColumnDropdown":
                return selectColumnDropdown;
            case "serialNumberCheckbox":
                return serialNumberCheckbox;
            case "serialNumberColumn":
                return serialNumberColumn;
            case "updatedAtCheckbox":
                return updatedAtCheckbox;
            case "updatedAtColumn":
                return updatedAtColumn;
            case "barcodeCheckbox":
                return barcodeCheckbox;
            case "barcodeColumn":
                return barcodeColumn;
            case "tenDisplayed":
                return tenDisplayed;
            case "twentyFiveDisplayed":
                return twentyFiveDisplayed;
            case "fiftyDisplayed":
                return fiftyDisplayed;
            case "descriptionInput":
                return descriptionInput;
            case "deleteButton":
                return deleteButton;
            case "no":
                return no;


        }
        return null;
    }


}


