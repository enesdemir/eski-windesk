package Pages._6_Maintenance;
import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;
public class Checklist extends Parent{

    public Checklist (){PageFactory.initElements(GWD.getDriver(), this);}

    //Left Nav Bar
    @FindBy(xpath = "//span[text()=\"Maintenance\"]")
    public WebElement MaintenancePage;

    @FindBy(xpath = "//span[text()=\"Checklist\"]")
    public WebElement ChecklistPage;

    //Within the page
    @FindBy(xpath = "//button[@title=\"Add Check List\"]")
    public WebElement AddCheckListBtn;

    //Within the form
    @FindBy(xpath = "//span[text()=\"Summary\"]")
    public WebElement SummarySection;

    @FindBy(xpath = "//span[text()=\"Check Items\"]")
    public WebElement CheckItemsSection;

    @FindBy(id = "ClientComponentFormNameInputText")
    public WebElement NameInput;

    @FindBy(id = "ClientComponentFormNameErrorMsg")
    public WebElement NameRequiredErrorMsg;

    @FindBy(id = "ClientComponentFormDescriptionInputText")
    public WebElement DescriptionInput;

    @FindBy(id = "ClientComponentFormDescriptionErrorMsg")
    public WebElement DescriptionRequiredErrorMsg;

    @FindBy(xpath = "//input[@name=\"estimatedTime\"]")
    public WebElement estimatedTimeInput;

    @FindBy(xpath = "//span[text()=\"Day\"]")
    public WebElement DayBtn;

    @FindBy(xpath = "//span[text()=\"Hour\"]")
    public WebElement HourBtn;

    @FindBy(xpath = "//button[contains(@class, 'datepicker')]")
    public WebElement ValidityDateInp;

    @FindBy(xpath = "//span[text()=\"Today\"]")
    public WebElement TodayBtnForValidityDate;

    @FindBy(xpath = "//input[@name=\"versionNo\"]")
    public WebElement versionNoInput;

    @FindBy(xpath = "//span[text()=\"Select Checklist Type\"]")
    public WebElement ChecklistTypeDropdown;

    @FindBy(xpath = "//span[text()=\"Active\"]")
    public WebElement ActiveSelection;

    @FindBy(xpath = "//span[text()=\"Passive\"]")
    public WebElement PassiveSelection;

    @FindBy(xpath = "//button[@title=\"Create OHS Message\"]")
    public WebElement CreateOHSMessageButton;

    @FindBy(id = "ClientComponentFormNameInputText")
    public WebElement NameInputForOHSMessage;


    @FindBy(id = "ClientComponentFormDescriptionInputText")
    public WebElement DescriptionForOHSMessageInput;

    @FindBy(xpath = "(//button[@title=\"Submit\"])[2]")
    public WebElement SubmitOHSMessage;

    @FindBy(xpath = "(//button[@aria-label=\"Close\"])[2]")
    public WebElement CloseOHSMessage;


    @FindBy(xpath = "//button[@title=\"Submit\"]")
    public WebElement SubmitChecklist;

    @FindBy(xpath = "//button[@aria-label=\"Close\"]")
    public WebElement CloseChecklist;

    //Filter and Sort

    @FindBy(xpath = "(//button[contains(@class, 'filter')])[1]")
    public WebElement NameFilter;

    @FindBy(xpath = "(//button[contains(@class, 'filter')])[2]")
    public WebElement DecriptionFilter;

    @FindBy(xpath = "(//button[contains(@class, 'filter')])[3]")
    public WebElement EstimatedTimeFilter;

    @FindBy(xpath = "(//button[contains(@class, 'filter')])[4]")
    public WebElement VersionNoFilter;

    @FindBy(xpath = "(//span[@data-pc-section=\"sort\"])[1]")
    public WebElement NameSort;

    @FindBy(xpath = "(//span[@data-pc-section=\"sort\"])[2]")
    public WebElement DescriptionSort;

    @FindBy(xpath = "(//span[@data-pc-section=\"sort\"])[3]")
    public WebElement ValidityDateSort;

    @FindBy(xpath = "(//span[@data-pc-section=\"sort\"])[4]")
    public WebElement EstimatedTimeSort;

    @FindBy(xpath = "(//span[@data-pc-section=\"sort\"])[5]")
    public WebElement VersionNoSort;

//Edit Delete Operations
    @FindBy(xpath = "(//i[contains(@class, 'three-dots')])[1]")
    public WebElement ThreeDots;

    @FindBy(xpath = "//span[text()=\"Edit\"]")
    public WebElement EditBtn;

    @FindBy(xpath = "//span[text()=\"Delete\"]")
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

    @FindBy(xpath="//li[@aria-label='10']")
    public WebElement Page10;

    @FindBy(xpath="//li[@aria-label='25']")
    public WebElement Page25;

    @FindBy(xpath="//li[@aria-label='50']")
    public WebElement Page50;





    public WebElement getWebElement(String element) {
        switch (element) {
            // Left Nav Bar
            case "MaintenancePage":
                return MaintenancePage;
            case "ChecklistPage":
                return ChecklistPage;
            case "AddCheckListBtn":
                return AddCheckListBtn;

            // Within the form
            case "SummarySection":
                return SummarySection;
            case "CheckItemsSection":
                return CheckItemsSection;
            case "NameInput":
                return NameInput;
            case "NameRequiredErrorMsg":
                return NameRequiredErrorMsg;
            case "DescriptionInput":
                return DescriptionInput;
            case "DescriptionRequiredErrorMsg":
                return DescriptionRequiredErrorMsg;
            case "estimatedTimeInput":
                return estimatedTimeInput;
            case "DayBtn":
                return DayBtn;
            case "HourBtn":
                return HourBtn;
            case "ValidityDateInp":
                return ValidityDateInp;
            case "TodayBtnForValidityDate":
                return TodayBtnForValidityDate;
            case "versionNoInput":
                return versionNoInput;
            case "ChecklistTypeDropdown":
                return ChecklistTypeDropdown;
            case "ActiveSelection":
                return ActiveSelection;
            case "PassiveSelection":
                return PassiveSelection;
            case "CreateOHSMessageButton":
                return CreateOHSMessageButton;
            case "NameInputForOHSMessage":
                return NameInputForOHSMessage;
            case "DescriptionForOHSMessageInput":
                return DescriptionForOHSMessageInput;
            case "SubmitOHSMessage":
                return SubmitOHSMessage;
            case "CloseOHSMessage":
                return CloseOHSMessage;
            case "SubmitChecklist":
                return SubmitChecklist;
            case "CloseChecklist":
                return CloseChecklist;

            // Filter and Sort
            case "NameFilter":
                return NameFilter;
            case "DecriptionFilter":
                return DecriptionFilter;
            case "EstimatedTimeFilter":
                return EstimatedTimeFilter;
            case "VersionNoFilter":
                return VersionNoFilter;
            case "NameSort":
                return NameSort;
            case "DescriptionSort":
                return DescriptionSort;
            case "ValidityDateSort":
                return ValidityDateSort;
            case "EstimatedTimeSort":
                return EstimatedTimeSort;
            case "VersionNoSort":
                return VersionNoSort;

            // Edit Delete Operations
            case "ThreeDots":
                return ThreeDots;
            case "EditBtn":
                return EditBtn;
            case "DeleteBtn":
                return DeleteBtn;

            // Page Index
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
