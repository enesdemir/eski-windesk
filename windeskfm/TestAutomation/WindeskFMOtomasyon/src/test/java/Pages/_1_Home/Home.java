package Pages._1_Home;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class Home extends Parent {
    public Home() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    //Login Page
    @FindBy(id = "username")
    public WebElement username;
    @FindBy(id = "password")
    public WebElement password;
    @FindBy(id = "kc-login")
    public WebElement signIn;
    @FindBy(id = "input-error")
    public WebElement invalidMessage;

    //Header
    @FindBy(id = "(//span[@class=\"overview-title\"])[1]")
    public WebElement WorkOrdersOnMeWriting;

    @FindBy(xpath = "//span[text()=\"Home\"]")
    public WebElement languageItem;
    @FindBy(xpath = "//*[@class='p-dropdown-items']/li[1]")
    public WebElement english;
    @FindBy(xpath = "//*[@class='p-dropdown-items']/li[2]")
    public WebElement turkish;
    @FindBy()
    public WebElement arabic;
    @FindBy(css = "button[data-test-id='notification-bell']")
    public WebElement notifications;

    //@FindBy(className = "profile-name")
    @FindBy(xpath = "//div[@class='user-point col-6 justify-content-center p-link']")
    public WebElement profileName;
    @FindBy(xpath = "//*[@class='p-link']/span[text()='Settings']")
    public WebElement settings;
    @FindBy(xpath = "//*[@class='p-link']/span[text()='Calendar']")
    public WebElement calendar;
    @FindBy(xpath = "//*[@class='p-link']/span[text()='Inbox']")
    public WebElement inbox;
    @FindBy(xpath = "//*[@class='p-link']/span[text()='Logout']")
    public WebElement logOut;
    @FindBy(xpath = "//i[@class='pi pi-users'][1]")
    public WebElement onlineOfflineIcon;
    @FindBy(xpath = "//*[@class='p-tabview-title'][text()='Online']")
    public WebElement online;
    @FindBy(xpath = "//*[@class='p-tabview-title'][text()='Offline']")
    public WebElement offline;
    @FindBy(xpath = "//*[@class='flex gap-2 justify-content-center']/a/i")
    public WebElement onlineOfflineClose;
    @FindBy(css = "#layout-config>button")
    public WebElement settingsButton;
    @FindBy(xpath = "//*[@id=\"layout-config\"]/div/div[1]/div/div[2]/div")
    public WebElement menuTypeStatic;
    @FindBy(xpath = "//*[@id=\"layout-config\"]/div/div[2]/div/div[2]")
    public WebElement menuTypesOverlay;
    @FindBy(xpath = "//*[@id=\"layout-config\"]/div/div[3]/div/div[2]")
    public WebElement menuTypeSlim;
    @FindBy(xpath = "//*[@id=\"layout-config\"]/div/div[4]/div/div[2]")
    public WebElement menuTypeHorizontal;
    @FindBy(xpath = "//*[@id=\"layout-config\"]/div/div[5]/div/div[2]")
    public WebElement colorSchemeDark;
    @FindBy(xpath = "//*[@id=\"layout-config\"]/div/div[6]/div/div[2]")
    public WebElement colorSchemeDim;
    @FindBy(xpath = "//*[@id=\"layout-config\"]/div/div[7]/div/div[2]/div")
    public WebElement colorSchemeLight;
    @FindBy(xpath = "//*[@id=\"layout-config\"]/div/div[8]/div/div[2]/div")
    public WebElement inputStyleOutlined;
    @FindBy(xpath = "//*[@id=\"layout-config\"]/div/div[9]/div/div[2]")
    public WebElement colorSchemeFilled;
    @FindBy(xpath = "//*[@class='p-inputswitch-slider']")
    public WebElement rippleEffect;
    @FindBy(css = "button[style=\"cursor: pointer; background-color: rgb(255, 255, 255);\"]")
    public WebElement menuThemesWhite;
    @FindBy(css = "button[style=\"cursor: pointer; background-color: rgb(52, 58, 64);\"]")
    public WebElement menuThemesDarkgray;
    @FindBy(css = "button[style=\"cursor: pointer; background-color: rgb(56, 142, 60);\"]")
    public WebElement menuThemesGreen;
    @FindBy(css = "button[style=\"cursor: pointer; background-color: rgb(48, 63, 159);\"]")
    public WebElement menuThemesIndigo;
    @FindBy(css = "button[style=\"cursor: pointer; background-color: rgb(123, 31, 162);\"]")
    public WebElement menuThemesPurple;
    @FindBy(css = "button[style=\"cursor: pointer; background-color: rgb(66, 165, 245);\"]")
    public WebElement componentThemesBlue;
    @FindBy(css = "button[style=\"cursor: pointer; background-color: rgb(126, 87, 194);\"]")
    public WebElement componentThemesDeeppurple;
    @FindBy(css = "button[style=\"cursor: pointer; background-color: rgb(38, 166, 154);\"]")
    public WebElement componentThemesTeal;
    @FindBy(css = "button[style=\"cursor: pointer; background-color: rgb(38, 198, 218);\"]")
    public WebElement componentThemesCyan;
    @FindBy(css = "button[style=\"cursor: pointer; background-color: rgb(236, 64, 122);\"]")
    public WebElement componentThemesPink;
    @FindBy(css = "div > div > div:nth-child(3) > button > svg")
    public WebElement errorMsgCancelBtn;

    //Left Navigation Bar
    @FindBy(css = "span.left-menu-top-text")
    public WebElement ifmLogo;

    //@FindBy(className = "menu-close-button")
    @FindBy(xpath = "//button[@class='menu-button p-link']")
    public WebElement menuCloseButton;
    @FindBy(xpath = "//span[text()='Home']")
    public WebElement home;
    //My Work Place
    @FindBy(xpath = "//span[text()='My Work Place']")
    public WebElement myWorkPlace;
    @FindBy(xpath = "//span[text()='My Work List']")
    public WebElement myWorkList;
    @FindBy(xpath = "//span[text()='My Agenda']")
    public WebElement myAgenda;
    @FindBy(xpath = "//span[text()='Search']")
    public WebElement search;
    @FindBy(xpath = "//span[text()='My Performance']")
    public WebElement myPerformance;
    @FindBy(xpath = "//span[@class='layout-menuitem-text'][text()='My Inventory']")
    public  WebElement myInventory;
    //Asset
    @FindBy(xpath = "//span[text()='Asset']")
    public WebElement asset;
    @FindBy(xpath = "//span[text()='Asset Library']")
    public WebElement assetLibrary;
    @FindBy(xpath = "//span[text()='Asset Performance']")
    public WebElement assetPerformance;
    @FindBy(xpath = "//span[text()='Asset Definitions']")
    public WebElement assetDefinitions;

    @FindBy(xpath = "//span[text()='Asset Tag']")
    public WebElement assetTag;
    @FindBy(xpath = "//span[@class='layout-menuitem-text'][text()='Asset Components']")
    public WebElement assetComponents;
    //Material - Warehouse
    @FindBy(xpath = "//span[text()='Material - Warehouse']")
    public WebElement material_Warehouse;
    @FindBy(xpath = "//span[text()='Material Request']")
    public WebElement materialRequest;
    @FindBy(xpath = "//span[text()='Material']")
    public WebElement material;
    @FindBy(xpath = "//span[text()='MW_Resource']")
    public WebElement materialResource;
    @FindBy(xpath = "//span[text()='Material Supplier']")
    public WebElement materialSupplier;
    @FindBy(xpath = "//span[text()='Warehouse']")
    public WebElement warehouse;
    @FindBy(xpath = "//span[text()='Material-Warehouse Definitions']")
    public WebElement material_WarehouseDefinitions;
    //Purchasing
    @FindBy(xpath = "//span[text()='Purchasing']")
    public WebElement purchasing;
    @FindBy(xpath = "//span[text()='Purchase Request']")
    public WebElement purchaseRequest;
    @FindBy(xpath = "//span[text()='Purchasing Order']")
    public WebElement purchasingOrder;
    @FindBy(xpath = "//span[text()='Acceptance']")
    public WebElement acceptance;
    @FindBy(xpath = "//span[text()='Purchasing Definitions']")
    public WebElement purchasingDefinitions;
    //Maintenance
    @FindBy(xpath = "//span[text()='Maintenance']")
    public WebElement maintenance;
    @FindBy(xpath = "//span[text()='Maintenance Plan']")
    public WebElement maintenancePlan;
    @FindBy(xpath = "//span[text()='Maintenance Schedule']")
    public WebElement maintenanceSchedule;
    @FindBy(xpath = "//span[text()='Maintenance Performance']")
    public WebElement maintenancePerformance;
    @FindBy(xpath = "//span[text()='Maintenance Definitions']")
    public WebElement maintenanceDefinitions;

    @FindBy(xpath = "//span[@class='layout-menuitem-text'][text()='Checklist']")
    public WebElement maintenanceChecklist;

    //Support
    @FindBy(xpath = "//span[text()='Support']")
    public WebElement support;

    @FindBy(xpath = "//span[text()='Support Services']")
    public WebElement supportServices;

    //Service
    @FindBy(xpath = "(//span[text()='Service'])[1]")
    public WebElement service1;
    @FindBy(xpath = "(//span[text()='Service'])[2]")
    public WebElement service2;
    @FindBy(xpath = "//span[text()='Service Supplier']")
    public WebElement serviceSupplier;
    @FindBy(xpath = "//span[text()='Service Contract']")
    public WebElement serviceContract;
    @FindBy(xpath = "//span[text()='SLA']")
    public WebElement SLA;

    @FindBy(xpath = "//span[@class='layout-menuitem-text'][text()='SLA Calendar']")
    public WebElement serviceSLACalendar;

    @FindBy(xpath = "//span[text()='Service Performance']")
    public WebElement servicePerformance;
    @FindBy(xpath = "//span[text()='Service Definitions']")
    public WebElement serviceDefinitions;
    //Space
    @FindBy(xpath = "//span[text()='Space']")
    public WebElement space;
    @FindBy(xpath = "//span[text()='Architecture']")
    public WebElement architecture;
    @FindBy(xpath = "//span[text()='Joint Space']")
    public WebElement jointSpace;
    @FindBy(xpath = "//span[text()='Contact List']")
    public WebElement contactList;
    @FindBy(xpath = "//span[text()='Space Definitions']")
    public WebElement spaceDefinitions;

    //MW_Resource
    @FindBy(xpath = "//span[text()='MW_Resource']")
    public WebElement resource;
    @FindBy(xpath = "//span[text()='Employee']")
    public WebElement employee;
    @FindBy(xpath = "//span[text()='Shift']")
    public WebElement shift;
    @FindBy(xpath = "//span[text()='Time & Attendance']")
    public WebElement time_Attendance;
    @FindBy(xpath = "//span[text()='MW_Resource Definitions']")
    public WebElement resourceDefinitions;

    //Help Desk
    @FindBy(xpath = "//span[text()='Help Desk']")
    public WebElement helpDesk;
    @FindBy(xpath = "//span[text()='Service Request']")
    public WebElement serviceRequest;

    @FindBy(xpath = "//span[text()='Service Monitoring']")
    public WebElement serviceMonitoring;
    @FindBy(xpath = "//span[text()='Help Desk Definitions']")
    public WebElement helpDeskDefinitions;

    //QA
    @FindBy(xpath = "//span[text()='QA']")
    public WebElement QA;
    @FindBy(xpath = "//span[text()='Quality Assurance']")
    public WebElement qualityAssurance;
    //OHS
    @FindBy(xpath = "(//span[text()='OHS'])[1]")
    public WebElement OHS1;
    @FindBy(xpath = "(//span[text()='OHS'])[2]")
    public WebElement OHS2;

    //Reports
    @FindBy(xpath = "//span[text()='Reports']")
    public WebElement reports;
    @FindBy(xpath = "//span[text()='Operation Reports']")
    public WebElement operationReports;
    @FindBy(xpath = "//span[text()='Management Reports']")
    public WebElement managementReports;

    //System Management
    @FindBy(xpath = "//span[text()='System Management']")
    public WebElement systemManagement;
    @FindBy(xpath = "//span[text()='User']")
    public WebElement user;
    @FindBy(xpath = "//span[text()='Work Place']")
    public WebElement workPlace;
    @FindBy(xpath = "//span[text()='System Settings']")
    public WebElement systemSettings;

    @FindBy(xpath = "//span[text()='Announcement']")
    public WebElement announcement;

    //User Work Space
    @FindBy(xpath = "//span[text()='Teknik WorkSpace']")
    public WebElement teknikWorkSpace;
    //////////////////////////////////////////////////////////////
    public WebElement getWebElement(String element) {
        switch (element) {
            //Login Page

            case "invalidMessage": return this.invalidMessage;
            case "username": return this.username;
            case "password": return this.password;
            case "signIn": return this.signIn;
            case "WorkOrdersOnMeWriting": return this.WorkOrdersOnMeWriting;
            //Header
            case "languageItem": return this.languageItem;
            case "english": return this.english;
            case "turkish": return this.turkish;
            case "arabic": return this.arabic;
            case "notifications": return this.notifications;
            case "profileName": return this.profileName;
            case "settings": return this.settings;
            case "calendar": return this.calendar;
            case "inbox": return this.inbox;
            case "logOut": return this.logOut;
            case "onlineOfflineIcon": return this.onlineOfflineIcon;
            case "online": return this.online;
            case "offline": return this.offline;
            case "onlineOfflineClose": return this.onlineOfflineClose;
            case "settingsButton": return this.settingsButton;
            case "menuTypeStatic": return this.menuTypeStatic;
            case "menuTypesOverlay": return this.menuTypesOverlay;
            case "menuTypeSlim": return this.menuTypeSlim;
            case "menuTypeHorizontal": return this.menuTypeHorizontal;
            case "colorSchemeDark": return this.colorSchemeDark;
            case "colorSchemeDim": return this.colorSchemeDim;
            case "colorSchemeLight": return this.colorSchemeLight;
            case "inputStyleOutlined": return this.inputStyleOutlined;
            case "colorSchemeFilled": return this.colorSchemeFilled;
            case "rippleEffect": return this.rippleEffect;
            case "menuThemesWhite": return this.menuThemesWhite;
            case "menuThemesDarkgray": return this.menuThemesDarkgray;
            case "menuThemesGreen": return this.menuThemesGreen;
            case "menuThemesIndigo": return this.menuThemesIndigo;
            case "menuThemesPurple": return this.menuThemesPurple;
            case "componentThemesBlue": return this.componentThemesBlue;
            case "componentThemesDeeppurple": return this.componentThemesDeeppurple;
            case "componentThemesTeal": return this.componentThemesTeal;
            case "componentThemesCyan": return this.componentThemesCyan;
            case "componentThemesPink": return this.componentThemesPink;
            //Left Navigation Bar
            case "ifmLogo": return this.ifmLogo;
            case "menuCloseButton": return this.menuCloseButton;
            case "errorMsgCancelBtn": return this.errorMsgCancelBtn;
            case "home": return this.home;
            //My Work Place
            case "myWorkPlace": return this.myWorkPlace;
            case "myWorkList": return this.myWorkList;
            case "myAgenda": return this.myAgenda;
            case "search": return this.search;
            case "myPerformance": return this.myPerformance;
            case "myInventory":return this.myInventory;
            //Asset
            case "asset": return this.asset;
            case "assetLibrary": return this.assetLibrary;
            case "assetPerformance": return this.assetPerformance;
            case "assetDefinitions": return this.assetDefinitions;
            //case "assetTag": return this.assetTag;
            case "assetComponents":return this.assetComponents;
            //Material - Warehouse
            case "material_Warehouse": return this.material_Warehouse;
            case "materialRequest": return this.materialRequest;
            case "material": return this.material;
            case "materialResource": return this.materialResource;
            case "materialSupplier": return this.materialSupplier;
            case "warehouse": return this.warehouse;
            case "material_WarehouseDefinitions": return this.material_WarehouseDefinitions;
            //Purchasing
            case "purchasing": return this.purchasing;
            case "purchaseRequest": return this.purchaseRequest;
            case "purchasingOrder": return this.purchasingOrder;
            case "acceptance": return this.acceptance;
            case "purchasingDefinitions": return this.purchasingDefinitions;
            //Maintenance
            case "maintenance": return this.maintenance;
            case "maintenancePlan": return this.maintenancePlan;
            case "maintenanceSchedule": return this.maintenanceSchedule;
            case "maintenancePerformance": return this.maintenancePerformance;
            case "maintenanceDefinitions": return this.maintenanceDefinitions;
            case "maintenanceChecklist":return this.maintenanceChecklist;

            //Support
            case "support":return this.support;
            case"supportServices":return this.supportServices;

            //Service
            case "service1": return this.service1;
            case "service2": return this.service2;
            case "serviceSupplier": return this.serviceSupplier;
            case "serviceContract": return this.serviceContract;
            case "SLA": return this.SLA;
            case "servicePerformance": return this.servicePerformance;
            case "serviceDefinitions": return this.serviceDefinitions;
            case "serviceSLACalendar":return this.serviceSLACalendar;

            //Space
            case "space": return this.space;
            case "architecture": return this.architecture;
            case "jointSpace": return this.jointSpace;
            case "contactList": return this.contactList;
            case "spaceDefinitions": return this.spaceDefinitions;

            //MW_Resource
            case "resource": return this.resource;
            case "employee": return this.employee;
            case "shift": return this.shift;
            case "time_Attendance": return this.time_Attendance;
            case "resourceDefinitions": return this.resourceDefinitions;

            //Help Desk
            case "helpDesk": return this.helpDesk;
            case "serviceRequest": return this.serviceRequest;
            case "announcement": return this.announcement;
            case "serviceMonitoring": return this.serviceMonitoring;
            case "helpDeskDefinitions": return this.helpDeskDefinitions;

            //QA
            case "QA": return this.QA;
            case "qualityAssurance": return this.qualityAssurance;

            //OHS
            case "OHS1": return this.OHS1;
            case "OHS2": return this.OHS2;

            //Reports
            case "reports": return this.reports;
            case "operationReports": return this.operationReports;
            case "managementReports": return this.managementReports;

            //System Management
            case "systemManagement": return this.systemManagement;
            case "user": return this.user;
            case "workPlace": return this.workPlace;
            case "systemSettings": return this.systemSettings;
            //User Work Space
            case "teknikWorkSpace": return this.teknikWorkSpace;
        }
        return null;
    }
}
