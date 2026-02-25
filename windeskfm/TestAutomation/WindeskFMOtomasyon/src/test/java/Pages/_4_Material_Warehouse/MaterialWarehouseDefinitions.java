package Pages._4_Material_Warehouse;
import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class MaterialWarehouseDefinitions extends Parent{
    public MaterialWarehouseDefinitions(){PageFactory.initElements(GWD.getDriver(), this);}

    //Material Return Request
    @FindBy(xpath = "//span[text()='Material Return Request']")
    public WebElement MaterialReturnRequestPage;

    @FindBy(xpath = "//button[@title='Add Material Return Request']")
    public WebElement AddMaterialReturnRequestBtn;

    @FindBy(xpath = "//span[text()='Select from list']")
    public WebElement SelectFromListDropdown;

    @FindBy(xpath = "//li[@aria-label=\"Work Order\"]")
    public WebElement WorkOrderOption;

    @FindBy(xpath = "//input[@name='description']")
    public WebElement DescriptionInp;

    @FindBy(xpath = "//button[@aria-label='Cancel']")
    public WebElement CancelBtn;

    @FindBy(xpath = "//button[@aria-label='Save']")
    public WebElement SaveBtn;

    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseBtn;

    @FindBy(xpath = "(//button[@aria-label='Go Request Tab'])[1]")
    public WebElement GoRequestTabBtn;

    @FindBy(xpath = "(//button[@aria-label='Delete'])[1]")
    public WebElement DeleteBtn;

    @FindBy(xpath = "//span[text()='Materials']")
    public WebElement MaterialsTab;

    @FindBy(xpath = "//span[text()='Requests']")
    public WebElement RequestsTab;


    //Query
    @FindBy(xpath = "//span[text()='Select Warehouse']")
    public WebElement SelectWarehouseQueryDropdown;

    @FindBy(xpath = "//li[@aria-label='Elektrik Deposu']")
    public WebElement ElektrikDeposuWarehouseOption;

    @FindBy(xpath = "//span[text()='Select Super Set']")
    public WebElement SelectSuperSetQueryDropdown;

    @FindBy(xpath = "//li[@aria-label='Spare']")
    public WebElement SpareOptionSuperSet;

    @FindBy(xpath = "//button[@aria-label=\"Query\"]")
    public WebElement QueryButton;

    @FindBy(xpath = "(//button[@aria-label=\"Save\"])[2]")
    public WebElement SaveMaterialsBtn;

    @FindBy(xpath = "//button[@aria-label=\"Send to SAP\"]")
    public WebElement SendToSAPBtn;

    //Material Consumption
    @FindBy(xpath = "//span[text()=\"Material Consumption\"]")
    public WebElement MaterialConsumptionPageBtn;

    @FindBy(xpath = "//button[@title=\"Add New Request\"]")
    public WebElement MC_AddConsumptionReqBtn;

    @FindBy(xpath = "//span[text()=\"Select from list\"]")
    public WebElement MC_SelectFromListDropdown;

    @FindBy(xpath = "//li[@aria-label=\"Work Order\"]")
    public WebElement MC_WorkOrderOption;

    @FindBy(xpath = "//input[@name=\"workOrderNo\"]")
    public WebElement MC_WorkOrderNoOption;

    @FindBy(xpath = "//button[@aria-label='Cancel']")
    public WebElement MC_CancelBtn;

    @FindBy(xpath = "//button[@aria-label='Save']")
    public WebElement MC_SaveBtn;

    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement MC_CloseBtn;

    @FindBy(xpath = "(//button[@aria-label='Go Request Tab'])[1]")
    public WebElement MC_GoRequestTabBtn;

    @FindBy(xpath = "(//button[@aria-label='Delete'])[1]")
    public WebElement MC_DeleteBtn;

    //Query
    @FindBy(xpath = "//span[text()='Select Warehouse']")
    public WebElement MC_SelectWarehouseQueryDropdown;

    @FindBy(xpath = "//li[@aria-label='Elektrik Deposu']")
    public WebElement MC_ElektrikDeposuWarehouseOption;

    @FindBy(xpath = "//span[text()='Select Super Set']")
    public WebElement MC_SelectSuperSetQueryDropdown;

    @FindBy(xpath = "//li[@aria-label='Spare']")
    public WebElement MC_SpareOptionSuperSet;

    @FindBy(xpath = "//button[@aria-label=\"Query\"]")
    public WebElement MC_QueryButton;

    @FindBy(xpath = "(//button[@aria-label=\"Save\"])[2]")
    public WebElement MC_SaveMaterialsBtn;

    @FindBy(xpath = "//button[@aria-label=\"Send to SAP\"]")
    public WebElement MC_SendToSAPBtn;


    public WebElement getWebElement(String element) {
        switch (element) {
            // Material Return Request
            case "MaterialReturnRequestPage":
                return MaterialReturnRequestPage;

            case "AddMaterialReturnRequestBtn":
                return AddMaterialReturnRequestBtn;

            case "SelectFromListDropdown":
                return SelectFromListDropdown;

            case "WorkOrderOption":
                return WorkOrderOption;

            case "DescriptionInp":
                return DescriptionInp;

            case "CancelBtn":
                return CancelBtn;

            case "SaveBtn":
                return SaveBtn;

            case "CloseBtn":
                return CloseBtn;

                case "GoRequestTabBtn":
                return GoRequestTabBtn;
            case "DeleteBtn":
                return DeleteBtn;

            case "MaterialsTab":
                return MaterialsTab;


            // Query
            case "SelectWarehouseQueryDropdown":
                return SelectWarehouseQueryDropdown;

            case "SelectSuperSetQueryDropdown":
                return SelectSuperSetQueryDropdown;

            case "RequestsTab":
                return RequestsTab;

            // Warehouse Options
            case "ElektrikDeposuWarehouseOption":
                return ElektrikDeposuWarehouseOption;
            case "SpareOptionSuperSet":
                return SpareOptionSuperSet;

            // Buttons
            case "QueryButton":
                return QueryButton;
            case "SaveMaterialsBtn":
                return SaveMaterialsBtn;
            case "SendToSAPBtn":
                return SendToSAPBtn;

            // Material Consumption
            case "MaterialConsumptionPageBtn":
                return MaterialConsumptionPageBtn;

            case "MC_AddConsumptionReqBtn":
                return MC_AddConsumptionReqBtn;

            case "MC_SelectFromListDropdown":
                return MC_SelectFromListDropdown;

            case "MC_WorkOrderOption":
                return MC_WorkOrderOption;

            case "MC_WorkOrderNoOption":
                return MC_WorkOrderNoOption;

            case "MC_CancelBtn":
                return MC_CancelBtn;

            case "MC_SaveBtn":
                return MC_SaveBtn;

            case "MC_CloseBtn":
                return MC_CloseBtn;

            case "MC_GoRequestTabBtn":
                return MC_GoRequestTabBtn;

            case "MC_DeleteBtn":
                return MC_DeleteBtn;

            // Material Consumption Query
            case "MC_SelectWarehouseQueryDropdown":
                return MC_SelectWarehouseQueryDropdown;

            case "MC_ElektrikDeposuWarehouseOption":
                return MC_ElektrikDeposuWarehouseOption;

            case "MC_SelectSuperSetQueryDropdown":
                return MC_SelectSuperSetQueryDropdown;


            case "MC_SpareOptionSuperSet":
                return MC_SpareOptionSuperSet;

            case "MC_QueryButton":
                return MC_QueryButton;

            case "MC_SaveMaterialsBtn":
                return MC_SaveMaterialsBtn;

            case "MC_SendToSAPBtn":
                return MC_SendToSAPBtn;

        }
return null;
        }
}

