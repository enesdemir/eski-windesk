package Pages._7_Support;
import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class SupportServices extends Parent{
    public SupportServices(){PageFactory.initElements(GWD.getDriver(), this);}

    @FindBy(xpath = "//button[@title=\"Add Support Planning\"]")
    public WebElement AddSupportPlanningBtn;

    @FindBy(xpath = "//input[@name=\"name\"]")
    public WebElement NameInp;

    @FindBy(xpath = "//div[@aria-label=\"Teknik Hizmetler\"]")
    public WebElement WorkspaceDropdown;

    @FindBy(xpath = "//div[@aria-label=\"Select Workflow\"]")
    public WebElement WorkflowDropdown;


    @FindBy(xpath = "//input[@name=\"description\"]")
    public WebElement DescriptionInp;


    @FindBy(xpath = "//div[@aria-label=\"Select Type\"]")
    public WebElement SelectTypeInp;

    @FindBy(xpath = "//div[@aria-label=\"Select Category\"]")
    public WebElement SelectCategoryInp;

    @FindBy(xpath = "//input[@placeholder=\"Press Enter to add tag\"]")
    public WebElement TagInp;


    @FindBy(xpath = "(//button[contains(@class, 'datepicker')])[1]")
    public WebElement StartDateInp;


    @FindBy(xpath = "(//button[contains(@class, 'datepicker')])[2]")
    public WebElement EndDateInp;


    @FindBy(xpath = "(//div[@data-pc-name=\"radiobutton\"])[10]")
    public WebElement ComponentRadioButton;

    @FindBy(xpath = "(//div[@data-pc-name=\"radiobutton\"])[11]")
    public WebElement LocationRadioButton;

    @FindBy(xpath = "(//div[@data-pc-name=\"radiobutton\"])[12]")
    public WebElement SystemRadioButton;

    @FindBy(xpath = "(//button[@aria-label=\"Filter\"])[2]")
    public WebElement AddScopeSelectionBtn;

    @FindBy(xpath = "(//div[@role=\"checkbox\"])[3]")
    public WebElement SelectScopeCheckbox;


    @FindBy(xpath = "//span[contains(@class, 'circle')]")
    public WebElement UnselectScopeBtn;


    @FindBy(xpath = "(//button[@title=\"Submit\"])[2]")
    public WebElement SubmitScopeBtn;

    @FindBy(xpath = "(//button[@aria-label=\"Close\"])[2]")
    public WebElement CloseSubmitScopeFormBtn;

    @FindBy(xpath = "//span[text()=\"Select Priority\"]")
    public WebElement SelectPriorityDropdown;


    @FindBy(xpath = "//span[@data-pc-section=\"chooseicon\"]")
    public WebElement ChooseFileBtn;

    //Form Pages

    @FindBy(xpath = "//span[text()=\"General\"]")
    public WebElement GeneralPage;

    @FindBy(xpath = "//span[text()=\"Scheduler\"]")
    public WebElement SchedulerPage;

    @FindBy(xpath = "//span[text()=\"Check List\"]")
    public WebElement CheckListPage;

    //Form Scheduler Page

    @FindBy(xpath = "//button[@title=\"Add Schedule\"]")
    public WebElement AddScheduleBtn;

    @FindBy(xpath = "//input[@placeholder=\"Enter Definition\"]")
    public WebElement DefinitionInput;


    @FindBy(xpath = "(//button[contains(@class, 'datepicker')])[1]")
    public WebElement ValidFromDateInp;


    @FindBy(xpath = "(//button[contains(@class, 'datepicker')])[2]")
    public WebElement ValidUntilDateInp;


    @FindBy(xpath = "//div[@aria-label=\"Select Recurrence Period\"]")
    public WebElement RecurrencePeriodInpDropdown;


    @FindBy(xpath = "//input[@value=\"24\"]")
    public WebElement ReminderHoursInp;

    @FindBy(xpath = "//input[@value=\"12\"]")
    public WebElement DelayNoticeInp;

    @FindBy(xpath = "(//div[@aria-label=\"Select\"])[1]")
    public WebElement SelectOfficialDayOptInp;

    @FindBy(xpath = "(//div[@aria-label=\"Select\"])[2]")
    public WebElement SelectWeekendOptInp;

    @FindBy(xpath = "(//button[@title=\"Submit\"])[2]")
    public WebElement SubmitNewScheduleBtn;

    @FindBy(xpath = "(//button[@aria-label=\"Close\"])[2]")
    public WebElement CloseNewScheduleFormBtn;

    @FindBy(xpath = "(//button[@title=\"Submit\"])[1]")
    public WebElement SubmitServicePlanBtn;

    @FindBy(xpath = "(//button[@aria-label=\"Close\"])[1]")
    public WebElement CloseServicePlanBtn;

    @FindBy(xpath = "//button[@title=\"Add Check List\"]")
    public WebElement AddCheckListBtn;

    @FindBy(xpath = "(//div[@data-pc-section=\"checkboxwrapper\"])[1]")
    public WebElement SelectChecklistCheckbox;

    @FindBy(xpath = "(//button[@title=\"More Information\"])[1]")
    public WebElement MoreInformationBtn;

    @FindBy(xpath = "(//button[@title=\"Submit\"])[2]")
    public WebElement SubmitCheckListBtn;

    @FindBy(xpath = "(//button[@aria-label=\"Close\"])[2]")
    public WebElement CloseCheckListBtn;

    @FindBy(xpath = "(//span[@data-pc-section=\"sort\"])[1]")
    public WebElement SupportNameSort;

    @FindBy(xpath = "(//button[contains(@class, 'filter')])[1]")
    public WebElement SupportNameFilter;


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

            // Add Support Planning
            case "AddSupportPlanningBtn":
                return AddSupportPlanningBtn;

            // General Information
            case "NameInp":
                return NameInp;

            case "WorkspaceDropdown":
                return WorkspaceDropdown;

            case "WorkflowDropdown":
                return WorkflowDropdown;

            case "DescriptionInp":
                return DescriptionInp;

            case "SelectTypeInp":
                return SelectTypeInp;

            case "SelectCategoryInp":
                return SelectCategoryInp;

            case "TagInp":
                return TagInp;

            case "StartDateInp":
                return StartDateInp;

            case "EndDateInp":
                return EndDateInp;

            case "ComponentRadioButton":
                return ComponentRadioButton;

            case "LocationRadioButton":
                return LocationRadioButton;

            case "SystemRadioButton":
                return SystemRadioButton;

            case "AddScopeSelectionBtn":
                return AddScopeSelectionBtn;

            case "SelectScopeCheckbox":
                return SelectScopeCheckbox;

            case "UnselectScopeBtn":
                return UnselectScopeBtn;

            case "SubmitScopeBtn":
                return SubmitScopeBtn;

            case "CloseSubmitScopeFormBtn":
                return CloseSubmitScopeFormBtn;

            case "SelectPriorityDropdown":
                return SelectPriorityDropdown;

            case "ChooseFileBtn":
                return ChooseFileBtn;

            // Form Pages
            case "GeneralPage":
                return GeneralPage;

            case "SchedulerPage":
                return SchedulerPage;

            case "CheckListPage":
                return CheckListPage;

            // Form Scheduler Page
            case "AddScheduleBtn":
                return AddScheduleBtn;

            case "DefinitionInput":
                return DefinitionInput;

            case "ValidFromDateInp":
                return ValidFromDateInp;

            case "ValidUntilDateInp":
                return ValidUntilDateInp;

            case "RecurrencePeriodInpDropdown":
                return RecurrencePeriodInpDropdown;

            case "ReminderHoursInp":
                return ReminderHoursInp;

            case "DelayNoticeInp":
                return DelayNoticeInp;

            case "SelectOfficialDayOptInp":
                return SelectOfficialDayOptInp;

            case "SelectWeekendOptInp":
                return SelectWeekendOptInp;

            case "SubmitNewScheduleBtn":
                return SubmitNewScheduleBtn;

            case "CloseNewScheduleFormBtn":
                return CloseNewScheduleFormBtn;

            // Service Plan
            case "SubmitServicePlanBtn":
                return SubmitServicePlanBtn;

            case "CloseServicePlanBtn":
                return CloseServicePlanBtn;

            // Add Check List
            case "AddCheckListBtn":
                return AddCheckListBtn;

            case "SelectChecklistCheckbox":
                return SelectChecklistCheckbox;

            case "MoreInformationBtn":
                return MoreInformationBtn;

            case "SubmitCheckListBtn":
                return SubmitCheckListBtn;

            case "CloseCheckListBtn":
                return CloseCheckListBtn;

            // Sorting and Filtering
            case "SupportNameSort":
                return SupportNameSort;

            case "SupportNameFilter":
                return SupportNameFilter;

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
