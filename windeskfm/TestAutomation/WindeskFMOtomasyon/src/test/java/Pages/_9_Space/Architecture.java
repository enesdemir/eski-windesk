package Pages._9_Space;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class Architecture extends Parent {
    public Architecture() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(id = "FacilityStructureBtn")
    public WebElement DownloadBtn;

    @FindBy(xpath = "//*[@id=\"ContextMenuBox\"]/div[1]/div[3]/button/span[1]")
    public WebElement ExportBtn;

    @FindBy(xpath = "//*[@class=\"p-tree-header\"]/span/input")
    public WebElement SearchBtn;

    //IFM
    @FindBy(xpath = "/html/body/div/div[2]/div/div[2]/div[2]/div[2]/div/ul/li[2]/div/span/span/button")
    public WebElement IfmAddNewItemBtn;

    @FindBy(xpath = "//*[@class=\"p-treenode\"]/div/button")
    public WebElement IfmExpandBtn;

    //right click
    @FindBy(xpath = "//*[@id=\"MenuRootContextMenu\"]/ul/li/a/span[2]")
    public WebElement AddItemBtn;

    @FindBy(xpath = "//*[@id=\"MenuRootContextMenu\"]/ul/li[2]/a/span[2]")
    public WebElement ImportBuildingBtn;

    @FindBy(xpath = "//*[@id=\"FileUpload\"]/div[1]/span/span")
    public WebElement ImportBuildingSelectFile;

    @FindBy(xpath = "//*[@id=\"FileUpload\"]/div[1]/button[1]/span")
    public WebElement ImportBuildingUpload;

    @FindBy(xpath = "//*[@id=\"FileUpload\"]/div[1]/button[2]/span")
    public WebElement ImportBuildingCancel;

    @FindBy(xpath = "//*[@id=\"ImportBuildingDialog\"]/div[1]/div[2]/button")
    public WebElement ImportBuildingPageCloseBtn;

    //left click
    @FindBy(id = "FacilityTypeDropdown")
    public WebElement AddNewItemFormFacilityType;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='Block']")
    public WebElement FacilityTypeBlock;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='Space']")
    public WebElement FacilityTypeSpace;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='Floor']")
    public WebElement FacilityTypeFloor;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='Building']")
    public WebElement FacilityTypeBuilding;

    @FindBy(xpath = "//*[@id=\"AddCancelBtn\"]/span[2]")
    public WebElement AddNewItemCancelBtn;

    @FindBy(xpath = "//*[@id=\"AddBtn\"]/span[2]")
    public WebElement AddNewItemAddBtn;

    //SPK
    @FindBy(xpath = "//div[@class='p-treenode-content p-highlight-contextmenu']/button")
    public WebElement SpkExpandBtn;

    //right click
    @FindBy(xpath = "(//button[@id='AddItemBtn'])[3]")
    public WebElement spkAddItem;

    @FindBy(id = "FacilityTypeDropdown")
    public WebElement SpkAddNewItemFormFacilityType;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='Block']")
    public WebElement SpkFacilityTypeBlock;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='Space']")
    public WebElement SpkFacilityTypeSpace;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='Floor']")
    public WebElement SpkFacilityTypeFloor;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='Building']")
    public WebElement SpkFacilityTypeBuilding;

    @FindBy(xpath = "//*[@id=\"AddCancelBtn\"]/span[2]")
    public WebElement SpkAddNewItemCancelBtn;

    @FindBy(xpath = "//*[@id=\"AddBtn\"]/span[2]")
    public WebElement SpkAddNewItemAddBtn;

    @FindBy(xpath = " (//button[@id=\"EditItemBtn\"])[2]")
    public WebElement spkEditItem;

    // disabled @FindBy(xpath = "") public WebElement spkEditItemFacilityType;

    @FindBy(xpath = "//*[@id=\"NameBox\"]/input")
    public WebElement spkEditItemName;

    @FindBy(xpath = "//*[@id=\"TagChips\"]/ul/li/input")
    public WebElement spkEditItemTag;

    @FindBy(xpath = "//*[@id=\"CategoryBox\"]/div/div[2]/div")
    public WebElement spkEditItemCategory;

    // spkEditItemCategory options
    @FindBy(xpath = "//*[@class='p-treenode-content p-treenode-selectable']/span[text()=' Assembly Facility']")
    public WebElement assemblyFacility;

    @FindBy(xpath = "//*[@class='p-treenode-label'][text()=' Convention and Exhibition Facility']")
    public WebElement conventionAndExhibitionFacility;

    @FindBy(xpath = "//*[@class='p-treenode-label'][text()=' Convention Center']")
    public WebElement conventionCenter;

    @FindBy(xpath = "//*[@class='p-treenode-label'][text()=' Conference Facility']")
    public WebElement conferenceFacilty;

    @FindBy(xpath = " //*[@class='p-treenode-label'][text()=' Meeting Facility']  ")
    public WebElement meetingFacility;

    @FindBy(xpath = " //*[@class='p-treenode-label'][text()=' Ceremonial Hall']  ")
    public WebElement ceremonialHall;

    @FindBy(xpath = "//*[@class='p-treenode-label'][text()=' Club or Organization Building']")
    public WebElement clubOrOrganizationBuilding;

    @FindBy(xpath = "//*[@class='p-treenode-label'][text()=' Education Facility']")
    public WebElement educationFacility;

    @FindBy(xpath = "//*[@class='p-treenode-label'][text()=' Daycare or Preschool Facility']")
    public WebElement daycareOrPreschoolFacility;

    @FindBy(xpath = "//*[@class='p-treenode-label'][text()=' Preschool Facility']")
    public WebElement preschoolFacility;

    @FindBy(xpath = "//*[@class='p-treenode-label'][text()=' Daycare Facility']")
    public WebElement daycareFacility;

    @FindBy(xpath = " //*[@class='p-treenode-label'][text()=' Health']  ")
    public WebElement health;

    @FindBy(xpath = "//*[@class='p-treenode-label'][text()=' Hospital']")
    public WebElement hospital;

    @FindBy(xpath = "//*[@class='p-treenode-label'][text()=' Clinic']")
    public WebElement clinic;

    @FindBy(id = "DescriptionInputText")
    public WebElement spkEditItemDescription;

    @FindBy(xpath = "//*[@id=\"StatusBox\"]/div")
    public WebElement spkEditItemStatus;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='sold']")
    public WebElement spkEditItemStatusOptionsSold;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='out of use']")
    public WebElement spkEditItemStatusOptionsOutOfUse;

    @FindBy(xpath = "//*[@class='p-dropdown-item p-highlight'][text()='In used']")
    public WebElement spkEditItemStatusOptionsInUsed;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='rented']")
    public WebElement spkEditItemStatusOptionsRented;

    @FindBy(id = "OwnerInputText")
    public WebElement spkEditItemOwner;

    @FindBy(id = "OperatorInputText")
    public WebElement spkEditItemOperator;

    @FindBy(id = "ContractorInputText")
    public WebElement spkEditItemContractor;

    @FindBy(id = "AreaMeasurementInputText")
    public WebElement spkEditItemAreaMeasurement;

    @FindBy(id = "HandoverDateCalendar")
    public WebElement spkEditItemHandoverDate;

    @FindBy(id = "OperationStartDateCalendar")
    public WebElement spkEditItemOperationStartDate;

    @FindBy(id = "WarrantyExpireDateCalendar")
    public WebElement spkEditItemWarrantyExpireDay;

    @FindBy(id = "ProjectDescriptionInputText")
    public WebElement spkEditItemProjectDescription;

    @FindBy(id = "SiteDescriptionInputText")
    public WebElement spkEditItemSiteDescription;

    @FindBy(id = "PhaseInputText")
    public WebElement spkEditItemPhase;

    @FindBy(id = "AddressInputText")
    public WebElement spkEditItemAddress;

    @FindBy(id = "ProjectNameInputText")
    public WebElement spkEditItemProjectName;

    // disabled @FindBy(xpath = "") public WebElement spkEditItemSiteName  ;

    @FindBy(xpath = "(//button[@id=\"DeleteBtn\"])[2]")
    public WebElement spkDelete;
    @FindBy(xpath = "//*[@id=\"DeleteConfirmationConfirmDialog\"]/div[3]/button[1]/span ")
    public WebElement DeleteConfirmationNo;

    @FindBy(xpath = " //*[@id=\"DeleteConfirmationConfirmDialog\"]/div[3]/button[2]/span")
    public WebElement DeleteConfirmationYes;

    @FindBy(xpath = "(//button[@id=\"DisplayItemBtn\"])[2]")
    public WebElement spkViewData;

    //Structure Detail
    @FindBy(xpath = "//*[@id=\"NameTitle\"][text()='Name']")
    public WebElement structureDetailName;

    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='Area Measurement']")
    public WebElement structureDetailAreaMeasurement;

    @FindBy(xpath = " //*[@id=\"CategoryTitle\"][text()='Category']")
    public WebElement structureDetailCategory;

    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='Code'] ")
    public WebElement structureDetailCode;

    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='Created At']")
    public WebElement structureDetailCreatedAt;

    @FindBy(xpath = " //*[@id=\"FieldTitle\"][text()='Created By']")
    public WebElement structureDetailCreatedBy;

    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='Description'] ")
    public WebElement structureDetailDescription;

    @FindBy(xpath = " //*[@id=\"FieldTitle\"][text()='External Facility Identifier']")
    public WebElement structureDetailExternalFacilityIdentifier;

    @FindBy(xpath = " //*[@id=\"FieldTitle\"][text()='External Facility Object']")
    public WebElement getStructureDetailExternalFacilityObject;

    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='External Identifier']")
    public WebElement structureDetailExternalIdentifier;

    @FindBy(xpath = " //*[@id=\"FieldTitle\"][text()='External Object']")
    public WebElement structureDetailExternalObject;
    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='External Site Identifier']")
    public WebElement structureDetailExternalSiteIdentifier;

    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='External Site Object'] ")
    public WebElement structureDetailExternalSiteObject;

    @FindBy(xpath = " //*[@id=\"FieldTitle\"][text()='External System']")
    public WebElement structureDetailExternalSystem;

    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='Node Type'] ")
    public WebElement structureDetailNodeType;

    @FindBy(xpath = " //*[@id=\"FieldTitle\"][text()='Phase']")
    public WebElement structureDetailPhase;

    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='Project Description'] ")
    public WebElement structureDetailProjectDescription;

    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='Project Name'] ")
    public WebElement structureDetailProjectName;

    @FindBy(xpath = "//*[@id=\"FieldTitle\"][text()='Site Description']")
    public WebElement structureDetailSiteDescription;

    @FindBy(xpath = " //*[@id=\"FieldTitle\"][text()='Site Name']")
    public WebElement structureDetailSiteName;

    @FindBy(id = "StatusTitle ")
    public WebElement structureDetailStatus;

    @FindBy(xpath = "//*[@id=\"StructureDetailDialog\"]/div[1]/div[2]/button")
    public WebElement structureDetailCancelBtn;

    //Spk right click
    @FindBy(xpath = "//*[@id=\"MenuBuildingContextMenu\"]/ul/li[5]/a/span[2]")
    public WebElement spkImportFloor;

    @FindBy(xpath = "//*[text()='Select File']")
    public WebElement spkImportFloorSelectFile;

    @FindBy(xpath = "//*[@id=\"FileUpload\"]/div[1]/button[1]")
    public WebElement spkImportFloorUpload;

    @FindBy(xpath = "//*[@id=\"FileUpload\"]/div[1]/button[2]")
    public WebElement spkImportFloorCancel;

    @FindBy(xpath = "//*[@id=\"ImportFloorDialog\"]/div[1]/div[2]/button")
    public WebElement spkImportFloorCancelBtn;

    @FindBy(xpath = "//*[@id=\"MenuBuildingContextMenu\"]/ul/li[6]/a/span[2]")
    public WebElement spkImportSpace;

    @FindBy(xpath = "//*[text()='Select File']")
    public WebElement spkImportSpaceSelectFile;

    @FindBy(xpath = "//*[@id=\"UploadFile\"]/div[1]/button[1]")
    public WebElement spkImportSpaceUpload;

    @FindBy(xpath = "//*[@id=\"UploadFile\"]/div[1]/button[2]")
    public WebElement spkImportSpaceCancel;

    @FindBy(xpath = "//*[@id=\"ImportSpaceDialog\"]/div[1]/div[2]/button")
    public WebElement spkImportSpaceCancelBtn;

    //S1 right click
    @FindBy(xpath = "//*[@id=\"MenuBlockContextMenu\"]/ul/li[1]/a/span[2]")
    public WebElement sAddItem;

    @FindBy(xpath = "//*[@id=\"FacilityTypeDropdown\"]")
    public WebElement sAddNewItemFormFacilityType;

    @FindBy(xpath = "//*[@id=\"AddCancelBtn\"]/span[2]")
    public WebElement sAddNewItemFormCancelBtn;

    @FindBy(xpath = "//*[@id=\"AddBtn\"]/span[2]")
    public WebElement sAddNewItemFormAddBtn;

    @FindBy(xpath = "//*[@id=\"MenuBlockContextMenu\"]/ul/li[2]/a/span[2]")
    public WebElement sEditItem;

    // disabled @FindBy(id = "FacilityTypeBox") public WebElement ;

    @FindBy(id = "NameInputText")
    public WebElement sEditItemName;

    @FindBy(id = "DescriptionInputText")
    public WebElement sEditItemDescription;

    @FindBy(xpath = "//*[@id=\"TagChips\"]/ul/li/input")
    public WebElement sEditItemTag;

    @FindBy(xpath = "//*[@id=\"EditCancelBtn\"]/span[2]")
    public WebElement sEditItemCancelBtn;

    @FindBy(xpath = "//*[@id=\"EditSaveBtn\"]/span[2]")
    public WebElement sEditItemSaveBtn;

    @FindBy(xpath = "//*[@id=\"DeleteConfirmationConfirmDialog\"]/div[3]/button[1]/span")
    public WebElement sDeleteConfirmationNo;

    @FindBy(xpath = "//*[@id=\"DeleteConfirmationConfirmDialog\"]/div[3]/button[2]/span")
    public WebElement sDeleteConfirmationYes;

    @FindBy(xpath = "//*[@id='NameTitle'][text()='Name']")
    public WebElement sWievDataName;

    @FindBy(xpath = "//*[@id='FieldTitle'][text()='Created At']")
    public WebElement sWievDataCreatedAt;

    @FindBy(xpath = "//*[@id='FieldTitle'][text()='Created By']")
    public WebElement sWievDataCreatedBy;

    @FindBy(xpath = "//*[@id='FieldTitle'][text()='Node Type']")
    public WebElement sWievDataNodeType;

    @FindBy(xpath = "//*[@id=\"StructureDetailDialog\"]/div[1]/div[2]/button")
    public WebElement sWievDataCancelBtn;

    public WebElement getWebElement (String elementName) {
        switch (elementName) {

            case "DownloadBtn":
                return this.DownloadBtn;
            case "ExportBtn":
                return this.ExportBtn;
            case "SearchBtn":
                return this.SearchBtn;
            case "IfmAddNewItemBtn":
                return this.IfmAddNewItemBtn;
            case "IfmExpandBtn":
                return this.IfmExpandBtn;
            case "AddItemBtn":
                return this.AddItemBtn;
            case "ImportBuildingBtn":
                return this.ImportBuildingBtn;
            case "ImportBuildingSelectFile":
                return this.ImportBuildingSelectFile;
            case "ImportBuildingUpload":
                return this.ImportBuildingUpload;
            case "ImportBuildingCancel":
                return this.ImportBuildingCancel;
            case "ImportBuildingPageCloseBtn":
                return this.ImportBuildingPageCloseBtn;
            case "AddNewItemFormFacilityType":
                return this.AddNewItemFormFacilityType;
            case "FacilityTypeBlock":
                return this.FacilityTypeBlock;
            case "FacilityTypeSpace":
                return this.FacilityTypeSpace;
            case "FacilityTypeFloor":
                return this.FacilityTypeFloor;
            case "FacilityTypeBuilding":
                return this.FacilityTypeBuilding;
            case "AddNewItemCancelBtn":
                return this.AddNewItemCancelBtn;
            case "AddNewItemAddBtn":
                return this.AddNewItemAddBtn;
            case "SpkExpandBtn":
                return this.SpkExpandBtn;
            case "spkAddItem":
                return this.spkAddItem;
            case "SpkAddNewItemFormFacilityType":
                return this.SpkAddNewItemFormFacilityType;
            case "SpkFacilityTypeBlock":
                return this.SpkFacilityTypeBlock;
            case "SpkFacilityTypeSpace":
                return this.SpkFacilityTypeSpace;
            case "SpkFacilityTypeFloor":
                return this.SpkFacilityTypeFloor;
            case "SpkFacilityTypeBuilding":
                return this.SpkFacilityTypeBuilding;
            case "SpkAddNewItemCancelBtn":
                return this.SpkAddNewItemCancelBtn;
            case "SpkAddNewItemAddBtn":
                return this.SpkAddNewItemAddBtn;
            case "spkEditItem":
                return this.spkEditItem;
            case "spkEditItemName":
                return this.spkEditItemName;
            case "spkEditItemTag":
                return this.spkEditItemTag;
            case "spkEditItemCategory":
                return this.spkEditItemCategory;
            case "assemblyFacility":
                return this.assemblyFacility;
            case "conventionAndExhibitionFacility":
                return this.conventionAndExhibitionFacility;
            case "conventionCenter":
                return this.conventionCenter;
            case "conferenceFacilty":
                return this.conferenceFacilty;
            case "meetingFacility":
                return this.meetingFacility;
            case "ceremonialHall":
                return this.ceremonialHall;
            case "clubOrOrganizationBuilding":
                return this.clubOrOrganizationBuilding;
            case "educationFacility":
                return this.educationFacility;
            case "daycareOrPreschoolFacility":
                return this.daycareOrPreschoolFacility;
            case "preschoolFacility":
                return this.preschoolFacility;
            case "daycareFacility":
                return this.daycareFacility;
            case "health":
                return this.health;
            case "hospital":
                return this.hospital;
            case "clinic":
                return this.clinic;
            case "spkEditItemDescription":
                return this.spkEditItemDescription;
            case "spkEditItemStatus":
                return this.spkEditItemStatus;
            case "spkEditItemStatusOptionsSold":
                return this.spkEditItemStatusOptionsSold;
            case "spkEditItemStatusOptionsOutOfUse":
                return this.spkEditItemStatusOptionsOutOfUse;
            case "spkEditItemStatusOptionsInUsed":
                return this.spkEditItemStatusOptionsInUsed;
            case "spkEditItemStatusOptionsRented":
                return this.spkEditItemStatusOptionsRented;
            case "spkEditItemOwner":
                return this.spkEditItemOwner;
            case "spkEditItemOperator":
                return this.spkEditItemOperator;
            case "spkEditItemContractor":
                return this.spkEditItemContractor;
            case "spkEditItemAreaMeasurement":
                return this.spkEditItemAreaMeasurement;
            case "spkEditItemHandoverDate":
                return this.spkEditItemHandoverDate;
            case "spkEditItemOperationStartDate":
                return this.spkEditItemOperationStartDate;
            case "spkEditItemWarrantyExpireDay":
                return this.spkEditItemWarrantyExpireDay;
            case "spkEditItemProjectDescription":
                return this.spkEditItemProjectDescription;
            case "spkEditItemSiteDescription":
                return this.spkEditItemSiteDescription;
            case "spkEditItemPhase":
                return this.spkEditItemPhase;
            case "spkEditItemAddress":
                return this.spkEditItemAddress;
            case "spkEditItemProjectName":
                return this.spkEditItemProjectName;
            case "spkDelete":
                return this.spkDelete;
            case "DeleteConfirmationNo":
                return this.DeleteConfirmationNo;
            case "DeleteConfirmationYes":
                return this.DeleteConfirmationYes;
            case "spkViewData":
                return this.spkViewData;
            case "structureDetailName":
                return this.structureDetailName;
            case "structureDetailAreaMeasurement":
                return this.structureDetailAreaMeasurement;
            case "structureDetailCategory":
                return this.structureDetailCategory;
            case "structureDetailCode":
                return this.structureDetailCode;
            case "structureDetailCreatedAt":
                return this.structureDetailCreatedAt;
            case "structureDetailCreatedBy":
                return this.structureDetailCreatedBy;
            case "structureDetailDescription":
                return this.structureDetailDescription;
            case "structureDetailExternalFacilityIdentifier":
                return this.structureDetailExternalFacilityIdentifier;
            case "getStructureDetailExternalFacilityObject":
                return this.getStructureDetailExternalFacilityObject;
            case "structureDetailExternalIdentifier":
                return this.structureDetailExternalIdentifier;
            case "structureDetailExternalObject":
                return this.structureDetailExternalObject;
            case "structureDetailExternalSiteIdentifier":
                return this.structureDetailExternalSiteIdentifier;
            case "structureDetailExternalSiteObject":
                return this.structureDetailExternalSiteObject;
            case "structureDetailExternalSystem":
                return this.structureDetailExternalSystem;
            case "structureDetailNodeType":
                return this.structureDetailNodeType;
            case "structureDetailPhase":
                return this.structureDetailPhase;
            case "structureDetailProjectDescription":
                return this.structureDetailProjectDescription;
            case "structureDetailProjectName":
                return this.structureDetailProjectName;
            case "structureDetailSiteDescription":
                return this.structureDetailSiteDescription;
            case "structureDetailSiteName":
                return this.structureDetailSiteName;
            case "structureDetailStatus":
                return this.structureDetailStatus;
            case "structureDetailCancelBtn":
                return this.structureDetailCancelBtn;
            case "spkImportFloor":
                return this.spkImportFloor;
            case "spkImportFloorSelectFile":
                return this.spkImportFloorSelectFile;
            case "spkImportFloorUpload":
                return this.spkImportFloorUpload;
            case "spkImportFloorCancel":
                return this.spkImportFloorCancel;
            case "spkImportFloorCancelBtn":
                return this.spkImportFloorCancelBtn;
            case "spkImportSpace":
                return this.spkImportSpace;
            case "spkImportSpaceSelectFile":
                return this.spkImportSpaceSelectFile;
            case "spkImportSpaceUpload":
                return this.spkImportSpaceUpload;
            case "spkImportSpaceCancel":
                return this.spkImportSpaceCancel;
            case "spkImportSpaceCancelBtn":
                return this.spkImportSpaceCancelBtn;
            case "sAddItem":
                return this.sAddItem;
            case "sAddNewItemFormFacilityType":
                return this.sAddNewItemFormFacilityType;
            case "sAddNewItemFormCancelBtn":
                return this.sAddNewItemFormCancelBtn;
            case "sAddNewItemFormAddBtn":
                return this.sAddNewItemFormAddBtn;
            case "sEditItem":
                return this.sEditItem;
            case "sEditItemName":
                return this.sEditItemName;
            case "sEditItemDescription":
                return this.sEditItemDescription;
            case "sEditItemTag":
                return this.sEditItemTag;
            case "sEditItemCancelBtn":
                return this.sEditItemCancelBtn;
            case "sEditItemSaveBtn":
                return this.sEditItemSaveBtn;
            case "sDeleteConfirmationNo":
                return this.sDeleteConfirmationNo;
            case "sDeleteConfirmationYes":
                return this.sDeleteConfirmationYes;
            case "sWievDataName":
                return this.sWievDataName;
            case "sWievDataCreatedAt":
                return this.sWievDataCreatedAt;
            case "sWievDataCreatedBy":
                return this.sWievDataCreatedBy;
            case "sWievDataNodeType":
                return this.sWievDataNodeType;
            case "sWievDataCancelBtn":
                return this.sWievDataCancelBtn;

        }
        return null;
    }
}
