package Pages._4_Material_Warehouse;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class MaterialRequest extends Parent {
    public MaterialRequest() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//span[text()='Request']")
    public WebElement RequestTitle;
    @FindBy(css = "//*[@class='p-toolbar p-component']/div/button/span[1]")
    public WebElement AddMatReqBtn;
    //Material Request Form
    @FindBy(xpath = "//span[text()='Select from list']")
    public WebElement ReqTypeDropdown;
    @FindBy(xpath = "//li[@aria-label='Project']")
    public WebElement ProjectOpt;
    @FindBy(xpath = "//li[@aria-label='Company Usage']")
    public WebElement CompanyUsageOpt;
    @FindBy(xpath = "//li[@aria-label='Other']")
    public WebElement OtherOpt;
    @FindBy(xpath = "//li[@aria-label='Urgent']")
    public WebElement UrgentOpt;
    @FindBy(xpath="//input[@name='description']")
    public WebElement Description;
    @FindBy(xpath="//button[@aria-label='Cancel']")
    public WebElement CancelBtn;
    @FindBy(xpath="//button[@aria-label='Save']")
    public WebElement SaveBtn;
    @FindBy(xpath="//button[@aria-label='Close']")
    public WebElement CloseBtn;
    //Under threeDpts
    @FindBy(xpath="//span[text()='Edit']")
    public WebElement EditBtn;
    @FindBy(xpath="//span[text()='Delete']")
    public WebElement DeleteBtn;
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
    @FindBy(xpath="//li[text()='10']")
    public WebElement Page10;
    @FindBy(xpath="//li[text()='25']")
    public WebElement Page25;
    @FindBy(xpath="//li[text()='50']")
    public WebElement Page50;



    public WebElement getWebElement(String element) {
        switch(element){
            case "RequestTitle":
                return RequestTitle;
            case "AddMatReqBtn":
                return AddMatReqBtn;
            //Material Request Form
            case "ReqTypeDropdown":
                return ReqTypeDropdown;
            case "ProjectOpt":
                return ProjectOpt;
            case "CompanyUsageOpt":
                return CompanyUsageOpt;
            case "OtherOpt":
                return OtherOpt;
            case "UrgentOpt":
                return UrgentOpt;
            case "Description":
                return Description;
            case "CancelBtn":
                return CancelBtn;
            case "SaveBtn":
                return SaveBtn;
            case "CloseBtn":
                return CloseBtn;
            //Under threeDpts
            case "EditBtn":
                return EditBtn;
            case "DeleteBtn":
                return DeleteBtn;
            //Page Index
            case "FirstPageBtn":
                return FirstPageBtn;
            case "PreviousPageBtn":
                return PreviousPageBtn;
            case "NextPageBtn":
                return NextPageBtn;
            case "LastPageBtn":
                return LastPageBtn;
            case "PageDropdown":
                return PageDropdown;
            case "Page10":
                return Page10;
            case "Page25":
                return Page25;
            case "Page50":
                return Page50;
        }

    return null;
    }

}
