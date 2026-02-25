package Pages._4_Material_Warehouse;
import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class Warehouse extends Parent{
    public Warehouse (){PageFactory.initElements(GWD.getDriver(), this);}
    //tekrar bak
    //@FindBy(xpath = "//button[@title='Add MW_Resource']")
    //public WebElement AddResourceBtn;
    @FindBy(xpath = "//input[@name='wareHouseCode']")
    public WebElement WarehouseCodeInp;
    @FindBy(xpath = "//input[@name='name']")
    public WebElement NameInp;
    @FindBy(xpath = "//span[text()='Select Group']")
    public WebElement SelectGroupDropdown;
    @FindBy(xpath = "//span[text()='Select Warehouse Type']")
    public WebElement SelectWarehouseDropdown;
    @FindBy(xpath = "(//div[@class='p-radiobutton-box'])[7]")
    public WebElement FIFORadiobutton;
    @FindBy(xpath = "(//div[@class='p-radiobutton-box'])[8]")
    public WebElement LIFORadiobutton;
    @FindBy(xpath = "//div[text()='empty']")
    public WebElement LocationInp;
    @FindBy(xpath = "//input[@name='area']")
    public WebElement AreaInp;
    @FindBy(xpath = "//input[@name='volume']")
    public WebElement VolumeInp;
    @FindBy(xpath = "//input[@name='startHour']")
    public WebElement StartHourInp;
    @FindBy(xpath = "//input[@name='endHour']")
    public WebElement EndHourInp;
    @FindBy(xpath = "//input[@name='description']")
    public WebElement DescriptionInp;
    @FindBy(xpath = "//input[@placeholder='Press Enter to add tag']")
    public WebElement TagInp;
    @FindBy(xpath = "//button[@aria-label='Cancel']")
    public WebElement CancelBtn;
    @FindBy(xpath = "//button[@aria-label='Add']")
    public WebElement AddBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseBtn;
    @FindBy(xpath = "(//span[@class='p-button-icon p-c pi pi-sign-in'])[1]")
    public WebElement SelectBtn;
    @FindBy(xpath = "(//div[@role='checkbox'])[1]")
    public WebElement CheckAllCheckbox;

    @FindBy(xpath = "(//i[contains(@class, 'dots')])[1]")
    public WebElement editDeleteBtn;
    @FindBy(xpath = "//span[text()='Delete']")
    public WebElement CL_DeleteBtn;
    @FindBy(xpath = "//button[@aria-label='No']")
    public WebElement NoDeleteBtn;
    @FindBy(xpath = "//button[@aria-label='Yes']")
    public WebElement YesDeleteBtn;
    @FindBy(xpath = "//span[text()='Edit']")
    public WebElement CL_EditBtn;
    @FindBy(xpath = "//button[@aria-label='Save']")
    public WebElement SaveBtn;
    //Page Index
    @FindBy(xpath = "//button[@aria-label='First Page']")
    public WebElement FirstPageBtn;
    @FindBy(xpath = "//button[@aria-label='Previous Page']")
    public WebElement PreviousPageBtn;
    @FindBy(xpath = "//button[@aria-label='Next Page']")
    public WebElement NextPageBtn;
    @FindBy(xpath = "//button[@aria-label='Last Page']")
    public WebElement LastPageBtn;
    @FindBy(xpath="//div[@aria-label='Choose']")
    public WebElement PageDropdown;
    @FindBy(xpath="//li[@aria-label='10']")
    public WebElement Page10;
    @FindBy(xpath="//li[@aria-label='25']")
    public WebElement Page25;
    @FindBy(xpath="//li[@aria-label='50']")
    public WebElement Page50;

    public WebElement getWebElement(String element) {
        switch (element) {
           // case "AddResourceBtn": return AddResourceBtn;
            case "WarehouseCodeInp": return WarehouseCodeInp;
            case "NameInp": return NameInp;
            case "SelectGroupDropdown": return SelectGroupDropdown;
            case "SelectWarehouseDropdown": return SelectWarehouseDropdown;
            case "FIFORadiobutton": return FIFORadiobutton;
            case "LIFORadiobutton": return LIFORadiobutton;
            case "LocationInp": return LocationInp;
            case "AreaInp": return AreaInp;
            case "VolumeInp": return VolumeInp;
            case "StartHourInp": return StartHourInp;
            case "EndHourInp": return EndHourInp;
            case "DescriptionInp": return DescriptionInp;
            case "TagInp": return TagInp;
            case "CancelBtn": return CancelBtn;
            case "AddBtn": return AddBtn;
            case "CloseBtn": return CloseBtn;
            case "SelectBtn": return SelectBtn;
            case "CheckAllCheckbox": return CheckAllCheckbox;
            case "editDeleteBtn": return editDeleteBtn;
            case "CL_DeleteBtn": return CL_DeleteBtn;
            case "NoDeleteBtn": return NoDeleteBtn;
            case "YesDeleteBtn": return YesDeleteBtn;
            case "CL_EditBtn": return CL_EditBtn;
            case "SaveBtn": return SaveBtn;
            case "FirstPageBtn": return FirstPageBtn;
            case "PreviousPageBtn": return PreviousPageBtn;
            case "NextPageBtn": return NextPageBtn;
            case "LastPageBtn": return LastPageBtn;
            case "PageDropdown": return PageDropdown;
            case "Page10": return Page10;
            case "Page25": return Page25;
            case "Page50": return Page50;

        }
        return null;
    }

}
