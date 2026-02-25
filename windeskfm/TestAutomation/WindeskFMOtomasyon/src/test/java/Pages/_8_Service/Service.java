package Pages._8_Service;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class Service  extends Parent {
    public Service() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//*[@class='p-button p-component p-button-rounded mr-2 p-button-primary p-button-icon-only']/span[1]")
    public WebElement addServiceBtn;

    @FindBy(id = "ClientServicesFormServiceDescriptionInputText")
    public WebElement addServiceFormServiceDescription;

    @FindBy(id = "ClientServicesFormTagChips")
    public WebElement addServiceFormTag;

    @FindBy(xpath = "//*[@class='p-treeselect-trigger']")
    public WebElement addServiceFormCategory;

    @FindBy(id = "ClientServicesFormDescriptionInputText")
    public WebElement addServiceFormDescription;

    @FindBy(xpath = "//*[@class='p-dropdown-label p-inputtext p-placeholder'][text()='Select Purchasing Group']")
    public WebElement addServiceFormPurchasingGroup;

    @FindBy(xpath = "//*[@class='p-dropdown-label p-inputtext p-placeholder'][text()='Select Measurement Unit']")
    public WebElement addServiceFormMeasurementUnit;

    @FindBy(xpath = "//*[@id='pr_id_269_header_1']/span[text()='Images']")
    public WebElement addServiceFormImages;

    @FindBy(xpath = "//*[@id=\"ClientServicesFormImagesBox\"]/div/div[1]/div/div[1]/span")
    public WebElement addServiceFormImagesChooseBtn;

    @FindBy(xpath = "//*[@id=\"ClientServicesFormImagesBox\"]/div/div[1]/div/div[1]/button")
    public WebElement addServiceFormImagesCancelBtn;

    @FindBy(xpath = "//*[@id='pr_id_269_header_2']/span[text()='Documents']")
    public WebElement addServiceFormDocuments;

    @FindBy(xpath = "//*[@id=\"ClientServicesFormDocumentsBox\"]/div/div[1]/div/div[1]/span")
    public WebElement addServiceFormDocumentsChooseBtn;

    @FindBy(xpath = "//*[@id=\"ClientServicesFormDocumentsBox\"]/div/div[1]/div/div[1]/button")
    public WebElement addServiceFormDocumentsCancelBtn;

    @FindBy(id = "ClientServicesFormFooterAddCancelBtn")
    public WebElement addServiceFormCancelBtn;

    @FindBy(id = "ClientServicesFormFooterAddBtn")
    public WebElement addServiceFormAddBtn;

    @FindBy(xpath = "//*[@class=\"p-dialog-header-icons\"]/button")
    public WebElement addServiceFormCloseBtn;

    @FindBy(xpath = "//*[@class=\"card\"]/div/div/button/span[1]")
    public WebElement ServiceAdvanceSearchBtn;

    @FindBy(xpath = "")
    public WebElement serviceServiceDescription;

    @FindBy(xpath = "//*[@class=\"p-column-title\"][text()='Service Type']")
    public WebElement serviceServiceType;

    @FindBy(xpath = "//*[@class=\"p-column-title\"][text()='Category']")
    public WebElement serviceCategory;

    @FindBy(xpath = "//*[@class=\"p-column-title\"][text()='Purchase Group']")
    public WebElement servicePurchaseGroup;

    @FindBy(xpath = "//*[@class=\"p-column-title\"][text()='Measurement Unit']")
    public WebElement serviceMeasurementUnit;

    @FindBy(xpath = "//*[@class=\"p-column-title\"][text()='Material Group']")
    public WebElement serviceMaterialGroup;

    @FindBy(xpath = "//*[@class=\"p-column-title\"][text()='Description']")
    public WebElement serviceDescription;

    @FindBy(xpath = "//*[@class=\"p-column-title\"]/button/span[1]")
    public WebElement serviceMoreColumnBtn;

    @FindBy(xpath = "//*[@class=\"p-multiselect-label p-placeholder\"][text()='Select Column']")
    public WebElement serviceMoreColumnSelectColumnDropDown;

    @FindBy(xpath = "//*[@class=\"p-multiselect-items p-component\"]/li[1]")
    public WebElement serviceMaterial;

    @FindBy(xpath = "//*[@class=\"p-multiselect-items p-component\"]/li[2]")
    public WebElement serviceFeatures;

    //@FindBy(xpath = "") public WebElement ServicePage10;
    //@FindBy(xpath = "") public WebElement ServicePage25;
    //@FindBy(xpath = "") public WebElement ServicePage50;

    public WebElement getWebElement(String element) {
        switch (element) {
            case "addServiceBtn":
                return this.addServiceBtn;
            case "addServiceFormServiceDescription":
                return this.addServiceFormServiceDescription;
            case "addServiceFormTag":
                return this.addServiceFormTag;
            case "addServiceFormCategory":
                return this.addServiceFormCategory;
            case "addServiceFormDescription":
                return this.addServiceFormDescription;
            case "addServiceFormPurchasingGroup":
                return this.addServiceFormPurchasingGroup;
            case "addServiceFormMeasurementUnit":
                return this.addServiceFormMeasurementUnit;
            case "addServiceFormImages":
                return this.addServiceFormImages;
            case "addServiceFormImagesChooseBtn":
                return this.addServiceFormImagesChooseBtn;
            case "addServiceFormImagesCancelBtn":
                return this.addServiceFormImagesCancelBtn;
            case "addServiceFormDocuments":
                return this.addServiceFormDocuments;
            case "addServiceFormDocumentsChooseBtn":
                return this.addServiceFormDocumentsChooseBtn;
            case "addServiceFormDocumentsCancelBtn":
                return this.addServiceFormDocumentsCancelBtn;
            case "addServiceFormCancelBtn":
                return this.addServiceFormCancelBtn;
            case "addServiceFormAddBtn":
                return this.addServiceFormAddBtn;
            case "addServiceFormCloseBtn":
                return this.addServiceFormCloseBtn;
            case "ServiceAdvanceSearchBtn":
                return this.ServiceAdvanceSearchBtn;
            case "serviceServiceDescription":
                return this.serviceServiceDescription;
            case "serviceServiceType":
                return this.serviceServiceType;
            case "serviceCategory":
                return this.serviceCategory;
            case "servicePurchaseGroup":
                return this.servicePurchaseGroup;
            case "serviceMeasurementUnit":
                return this.serviceMeasurementUnit;
            case "serviceMaterialGroup":
                return this.serviceMaterialGroup;
            case "serviceDescription":
                return this.serviceDescription;
            case "serviceMoreColumnBtn":
                return this.serviceMoreColumnBtn;
            case "serviceMoreColumnSelectColumnDropDown":
                return this.serviceMoreColumnSelectColumnDropDown;
            case "serviceMaterial":
                return this.serviceMaterial;
            case "serviceFeatures":
                return this.serviceFeatures;
        }
        return null;
    }

}
