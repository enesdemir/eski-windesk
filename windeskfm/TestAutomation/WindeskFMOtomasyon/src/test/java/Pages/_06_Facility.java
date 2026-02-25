package Pages;

import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class _06_Facility extends Parent{
    public _06_Facility() {
        PageFactory.initElements(GWD.getDriver(), this);
    }


    @FindBy(xpath = "//span[text()='_06_Facility']")
    public WebElement facility;

    @FindBy(xpath = "//span[text()='Structures']")
    public WebElement structures;

    @FindBy(xpath = "//span[text()='Zone']")
    public WebElement zone;

    @FindBy(xpath = "//span[text()='Contact']")
    public WebElement contact;

    @FindBy(xpath = "//span[text()='_06_Facility Classifications']")
    public WebElement facilityClassifications;


    @FindBy(css = "#SelectBuildingKeyTree>div:nth-child(1)")
    public WebElement jointSpaceSearchBox;

    @FindBy(css = "#FacilityStructureManagementTreeBox input")
    public WebElement facilityStructureManagementSearchBox;

    @FindBy(css = "#MenuBuildingContextMenu>ul:nth-child(1)>li:nth-child(1)")
    public WebElement FacilityStructureManagementAddItem;

    @FindBy(css = "#MenuBuildingContextMenu>ul:nth-child(1)>li:nth-child(2)")
    public WebElement FacilityStructureManagementEditItem;

    @FindBy(css = "#MenuBuildingContextMenu>ul:nth-child(1)>li:nth-child(3)")
    public WebElement FacilityStructureManagementDelete;

    @FindBy(css = "#MenuBuildingContextMenu>ul:nth-child(1)>li:nth-child(4)")
    public WebElement FacilityStructureManagementViewData;

    @FindBy(css = "#MenuBuildingContextMenu>ul:nth-child(1)>li:nth-child(5)")
    public WebElement FacilityStructureManagementImportFloor;

    @FindBy(css = "#MenuBuildingContextMenu>ul:nth-child(1)>li:nth-child(6)")
    public WebElement FacilityStructureManagementImportSpace;

    @FindBy(id = "#FacilityTypeDropdown")
    public WebElement facilityTypeDropdown;

    @FindBy(xpath = "//li[text()='Space']")
    public WebElement space;

    @FindBy(xpath = "//li[text()='Building']")
    public WebElement building;

    @FindBy(xpath = "//li[text()='Floor']")
    public WebElement floor;

    @FindBy(xpath = "//li[text()='Block']")
    public WebElement block;

    @FindBy(id = "NameInputText")
    public WebElement nameInputText;

    @FindBy(css = "#CodeBox>#NameInputText")
    public WebElement codeInputText;

    @FindBy(id = "ArchitecturalNameInputText")
    public WebElement architecturalNameInputText;

    @FindBy(id = "ArchitecturalCodeInputText")
    public WebElement architecturalCodeInputText;

    @FindBy(css = "#TagChips input")
    public WebElement tag;

    @FindBy(css = "#SelectCategoryBox svg")
    public WebElement selectCategoryBox;

    @FindBy(css = "#SelectUsageBox svg")
    public WebElement selectUsageBox;

    @FindBy(css = "#SelectStatusBox svg")
    public WebElement selectStatusBox;

    @FindBy(id = "DescriptionInputText")
    public WebElement descriptionInputText;

    @FindBy(css = "RoomTagChips input")
    public WebElement roomTag;

    @FindBy(id = "UsableHeightInputText")
    public WebElement usableHeightInputText;

    @FindBy(id = "GrossAreaInputText")
    public WebElement grossAreaInputText;

    @FindBy(id = "NetAreaInputText")
    public WebElement netAreaInputText;

    @FindBy(xpath = "//span[text()=' Care Spaces']")
    public WebElement careSpaces;

    @FindBy(xpath = "//span[text()=' Grooming Spaces']")
    public WebElement groomingSpaces;

    @FindBy(xpath = "//span[text()=' Healing Spaces']")
    public WebElement healingSpaces;

    @FindBy(xpath = "//span[text()=' Dressing Spaces']")
    public WebElement dressingSpaces;

    @FindBy(xpath = "//span[text()=' Cleaning Spaces']")
    public WebElement cleaningSpaces;

    @FindBy(xpath = "//span[text()=' Other Grooming Spaces']")
    public WebElement otherGroomingSpaces;

    @FindBy(xpath = "//span[text()=' Dressing Room']")
    public WebElement dressingRoom;

    @FindBy(xpath = "//span[text()=' Restroom']")
    public WebElement restroom;

    @FindBy(xpath = "//span[text()=' Physical Examination Room']")
    public WebElement physicalExaminationRoom;

    @FindBy(xpath = "//span[text()=' Other Healing Spaces']")
    public WebElement otherHealingSpaces;

    @FindBy(xpath = "//span[text()=' Treatment Room']")
    public WebElement treatmentRoom;

    @FindBy(xpath = "//span[text()=' Scanning/Imaging Room']")
    public WebElement scanningImagingRoom;

    @FindBy(xpath = "//span[text()=' Work Spaces']")
    public WebElement workSpaces;

    @FindBy(xpath = "//span[text()=' Production:  Fabrication:  and Maintenance Spaces']")
    public WebElement productionFabricationAndMaintenanceSpaces;

    @FindBy(xpath = "//span[text()=' Creative:  Study:  and Administrative Spaces']")
    public WebElement creativeStudyAndAdministrativeSpaces;

    @FindBy(xpath = "//span[text()=' Production Spaces']")
    public WebElement productionSpaces;

    @FindBy(xpath = "//span[text()=' Clean Room']")
    public WebElement cleanRoom;

    @FindBy(xpath = "//span[text()=' Administrative Spaces']")
    public WebElement administrativeSpaces;

    @FindBy(xpath = "//span[text()=' Study Spaces']")
    public WebElement studySpaces;

    @FindBy(xpath = "//span[text()=' Copy Room']")
    public WebElement copyRoom;

    @FindBy(xpath = "//span[text()=' Office']")
    public WebElement office;

    @FindBy(xpath = "//span[text()=' Laboratory']")
    public WebElement laboratory;

    @FindBy(xpath = "//span[text()=' Storage Spaces']")
    public WebElement storageSpaces;

    @FindBy(xpath = "//span[text()=' Fixed Location Storage Spaces']")
    public WebElement fixedLocationStorageSpaces;

    @FindBy(xpath = "//span[text()=' Specialty Storage Spaces']")
    public WebElement specialityStorageSpaces;

    @FindBy(xpath = "//span[text()=' Storage Room']")
    public WebElement storageRoom;

    @FindBy(xpath = "//span[text()=' Soiled Storage Room Space']")
    public WebElement solidStorageRoomSpace;

    @FindBy(xpath = "//span[text()=' _06_Facility Service Spaces']")
    public WebElement facilityServiceSpaces;

    @FindBy(xpath = "//span[text()=' _06_Facility Equipment Service Spaces']")
    public WebElement facilityEquipmentServiceSpaces;

    @FindBy(xpath = "//span[text()=' General _06_Facility Service Spaces']")
    public WebElement generalFacilityServiceSpaces;

    @FindBy(xpath = "//span[text()=' Service Distribution Spaces']")
    public WebElement serviceDistributionSpaces;

    @FindBy(xpath = "//span[text()=' Electrical Room']")
    public WebElement electricalRoom;

    @FindBy(xpath = "//span[text()=' Elevator Shaft']")
    public WebElement elevatorShaft;

    @FindBy(xpath = "//span[text()=' Equipment Room']")
    public WebElement equipmentRoom;

    @FindBy(xpath = "//span[text()=' Mechanical Room']")
    public WebElement mechanicalRoom;

    @FindBy(xpath = "//span[text()=' Other General _06_Facility Service Spaces']")
    public WebElement otherGeneralFacilityServiceSpaces;

    @FindBy(xpath = "//span[text()=' Resting Spaces']")
    public WebElement restingSpaces;

    @FindBy(xpath = "//span[text()=' Waiting Spaces']")
    public WebElement waitingSpaces;

    @FindBy(xpath = "//span[text()=' General Resting Spaces']")
    public WebElement generalRestingSpaces;

    @FindBy(xpath = "//span[text()=' Waiting Room']")
    public WebElement waitingRoom;

    @FindBy(xpath = "//span[text()=' Break Room']")
    public WebElement breakRoom;

    @FindBy(xpath = "//span[text()=' Circulation Spaces']")
    public WebElement circulationSpaces;

    @FindBy(xpath = "//span[text()=' Vertical Circulation Spaces']")
    public WebElement verticalCirculationSpaces;

    @FindBy(xpath = "//span[text()=' Transitional Circulation Spaces']")
    public WebElement transitionalCirculationSpaces;

    @FindBy(xpath = "//span[text()=' Horizontal Circulation Spaces']")
    public WebElement horizontalCirculationSpaces;

    @FindBy(xpath = "//span[text()=' Stairway']")
    public WebElement stairway;

    @FindBy(xpath = "//span[text()=' Entry Vestibule']")
    public WebElement entryVestibule;

    @FindBy(xpath = "//span[text()=' Other Transitional Circulation Spaces']")
    public WebElement  otherTransitionalCirculationSpaces;

    @FindBy(xpath = "//span[text()=' Coridor']")
    public WebElement coridor;

    @FindBy(xpath = "//span[text()=' Interaction Spaces']")
    public WebElement interactionSpaces;

    @FindBy(xpath = "//span[text()=' Gathering Spaces']")
    public WebElement gatheringSpaces;

    @FindBy(xpath = "//span[text()=' Meeting Spaces']")
    public WebElement meetingSpaces;

    @FindBy(xpath = "//span[text()=' Reception Space']")
    public WebElement receptionSpace;

    @FindBy(xpath = "//span[text()=' Classroom']")
    public WebElement classroom;

    @FindBy(xpath = "//span[text()=' Conference Room']")
    public WebElement  conferenceRoom;

    @FindBy(xpath = "//div[@class='p-dialog-header-icons']//button")
    public WebElement addNewItemCloseBtn;
    public WebElement getWebElement(String element){
        switch (element){
            case "facility": return this.facility;
            case "structures": return this.structures;
            case "zone": return this.zone;
            case "contact": return this.contact;
            case "facilityClassifications": return this.facilityClassifications;
            case "jointSpaceSearchBox": return this.jointSpaceSearchBox;
            case "facilityStructureManagementSearchBox": return this.facilityStructureManagementSearchBox;
            case "FacilityStructureManagementAddItem": return this.FacilityStructureManagementAddItem;
            case "FacilityStructureManagementEditItem": return this.FacilityStructureManagementEditItem;
            case "FacilityStructureManagementDelete": return this.FacilityStructureManagementDelete;
            case "FacilityStructureManagementViewData": return this.FacilityStructureManagementViewData;
            case "FacilityStructureManagementImportFloor": return this.FacilityStructureManagementImportFloor;
            case "FacilityStructureManagementImportSpace": return this.FacilityStructureManagementImportSpace;
            case "facilityTypeDropdown": return this.facilityTypeDropdown;
            case "space": return this.space;
            case "building": return this.building;
            case "floor": return this.floor;
            case "block": return this.block;
            case "nameInputText": return this.nameInputText;
            case "codeInputText": return this.codeInputText;
            case "architecturalNameInputText": return this.architecturalNameInputText;
            case "architecturalCodeInputText": return this.architecturalCodeInputText;
            case "tag": return this.tag;
            case "selectCategoryBox": return this.selectCategoryBox;
            case "selectUsageBox": return this.selectUsageBox;
            case "selectStatusBox": return this.selectStatusBox;
            case "descriptionInputText": return this.descriptionInputText;
            case "roomTag": return this.roomTag;
            case "usableHeightInputText": return this.usableHeightInputText;
            case "grossAreaInputText": return this.grossAreaInputText;
            case "netAreaInputText": return this.netAreaInputText;
            case "careSpaces": return this.careSpaces;
            case "groomingSpaces": return this.groomingSpaces;
            case "healingSpaces": return this.healingSpaces;
            case "dressingSpaces": return this.dressingSpaces;
            case "cleaningSpaces": return this.cleaningSpaces;
            case "otherGroomingSpaces": return this.otherGroomingSpaces;
            case "dressingRoom": return this.dressingRoom;
            case "restroom": return this.restroom;
            case "physicalExaminationRoom": return this.physicalExaminationRoom;
            case "otherHealingSpaces": return this.otherHealingSpaces;
            case "treatmentRoom": return this.treatmentRoom;
            case "scanningImagingRoom": return this.scanningImagingRoom;
            case "workSpaces": return this.workSpaces;
            case "productionFabricationAndMaintenanceSpaces": return this.productionFabricationAndMaintenanceSpaces;
            case "creativeStudyAndAdministrativeSpaces": return this.creativeStudyAndAdministrativeSpaces;
            case "productionSpaces": return this.productionSpaces;
            case "cleanRoom": return this.cleanRoom;
            case "administrativeSpaces": return this.administrativeSpaces;
            case "studySpaces": return this.studySpaces;
            case "copyRoom": return this.copyRoom;
            case "office": return this.office;
            case "laboratory": return this.laboratory;
            case "storageSpaces": return this.storageSpaces;
            case "fixedLocationStorageSpaces": return this.fixedLocationStorageSpaces;
            case "specialityStorageSpaces": return this.specialityStorageSpaces;
            case "storageRoom": return this.storageRoom;
            case "solidStorageRoomSpace": return this.solidStorageRoomSpace;
            case "facilityServiceSpaces": return this.facilityServiceSpaces;
            case "facilityEquipmentServiceSpaces": return this.facilityEquipmentServiceSpaces;
            case "generalFacilityServiceSpaces": return this.generalFacilityServiceSpaces;
            case "serviceDistributionSpaces": return this.serviceDistributionSpaces;
            case "electricalRoom": return this.electricalRoom;
            case "elevatorShaft": return this.elevatorShaft;
            case "equipmentRoom": return this.equipmentRoom;
            case "mechanicalRoom": return this.mechanicalRoom;
            case "otherGeneralFacilityServiceSpaces": return this.otherGeneralFacilityServiceSpaces;
            case "restingSpaces": return this.restingSpaces;
            case "waitingSpaces": return this.waitingSpaces;
            case "generalRestingSpaces": return this.generalRestingSpaces;
            case "waitingRoom": return this.waitingRoom;
            case "breakRoom": return this.breakRoom;
            case "circulationSpaces": return this.circulationSpaces;
            case "verticalCirculationSpaces": return this.verticalCirculationSpaces;
            case "transitionalCirculationSpaces": return this.transitionalCirculationSpaces;
            case "horizontalCirculationSpaces": return this.horizontalCirculationSpaces;
            case "stairway": return this.stairway;
            case "entryVestibule": return this.entryVestibule;
            case "otherTransitionalCirculationSpaces": return this.otherTransitionalCirculationSpaces;
            case "coridor": return this.coridor;
            case "interactionSpaces": return this.interactionSpaces;
            case "gatheringSpaces": return this.gatheringSpaces;
            case "meetingSpaces": return this.meetingSpaces;
            case "receptionSpace": return this.receptionSpace;
            case "classroom": return this.classroom;
            case "conferenceRoom": return this.conferenceRoom;
            case "addNewItemCloseBtn": return this.addNewItemCloseBtn;
                 }
        return null;
    }
}
