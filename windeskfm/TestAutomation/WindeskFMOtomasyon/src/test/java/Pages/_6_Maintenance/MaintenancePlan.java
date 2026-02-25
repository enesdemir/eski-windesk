package Pages._6_Maintenance;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class MaintenancePlan extends Parent{
    public MaintenancePlan (){PageFactory.initElements(GWD.getDriver(), this);}

    @FindBy(xpath = "//button[@title=\"Add Maintenance Planning\"]")
    public WebElement addButton;

    @FindBy(xpath = "//span[text()=\"General\"]")
    public WebElement generalTab;

    @FindBy(xpath = "//span[text()=\"Scheduler\"]")
    public WebElement schedulerTab;

    @FindBy(xpath = "//span[text()=\"Check List\"]")
    public WebElement checkListTab;

    @FindBy(xpath = "//span[text()=\"Spare\"]")
    public WebElement spareTab;


    @FindBy(xpath = "//input[@name=\"name\"]")
    public WebElement nameInput;

    @FindBy(xpath = "//div[@aria-label=\"Select Workflow\"]")
    public WebElement workflowDropdown;

    @FindBy(xpath = "(//li[@class=\"p-dropdown-item\"])[1]")
    public WebElement workflowOption;

    @FindBy(xpath = "//div[@aria-label=\"Select Type\"]")
    public WebElement maintenanceTypeDropdown;

    @FindBy(xpath = "//li[@aria-label=\"Periodic Maintenance\"]")
    public WebElement maintenanceTypeOption;

    @FindBy(xpath = "//div[@aria-label=\"Select Category\"]")
    public WebElement categoryDropdown;

    @FindBy(xpath = "//li[@aria-label=\"Other\"]")
    public WebElement categoryOption;

    @FindBy(xpath = "(//button[@class=\"p-button p-component p-datepicker-trigger p-button-icon-only\"])[1]")
    public WebElement startDate;

    @FindBy(xpath = "(//button[@class=\"p-button p-component p-datepicker-trigger p-button-icon-only\"])[2]")
    public WebElement endDate;

    @FindBy(xpath = "(//input[@class=\"p-inputtext p-component integrated-input required integrated-input required\"])[2]")
    public WebElement endDateInput;

    @FindBy(xpath = "//td[@class=\"p-datepicker-today\"]")
    public WebElement todayButton;

    @FindBy(xpath = "//button[@class=\"p-datepicker-next\"]")
    public WebElement nextButton;


    @FindBy(xpath = "//button[text()=\"2024\"]")
    public WebElement twoThousandTwentyFour;

    @FindBy(xpath = "//span[text()=\"2025\"]")
    public WebElement twoThousandTwentyFive;

    @FindBy(xpath = "//span[text()=\"2028\"]")
    public WebElement twoThousandTwentyEight;

    @FindBy(xpath = "//span[text()=\"Jan\"]")
    public WebElement januaryCalendar;

    @FindBy(xpath = "(//span[text()=\"2\"])[1]")
    public WebElement endDateOption;

    @FindBy(xpath = "//div[@aria-label=\"Select Priority\"]")
    public WebElement priorityDropdown;

    @FindBy(xpath = "//li[@aria-label=\"Routine \"]")
    public WebElement priorityOption;

    @FindBy(xpath = "//button[@title=\"Add Schedule\"]")
    public WebElement addScheduleButton;

    @FindBy(xpath = "//input[@placeholder=\"Enter Definition\"]")
    public WebElement definitionInput;

    @FindBy(xpath = "//div[@aria-label=\"Select Recurrence Period\"]")
    public WebElement recurrencePeriodDropdown;

    @FindBy(xpath = "//li[text()=\"Daily\"]")
    public WebElement dailyOption;

    @FindBy(xpath = "//li[text()=\"Weekly (Day Name of Week)\"]")
    public WebElement weeklyDayNameOfWeekOption;

    @FindBy(xpath = "//li[text()=\"Monthly (Ordinal Day of Month)\"]")
    public WebElement monthlyOrdinalDayOfMonthOption;

    @FindBy(xpath = "//li[text()=\"Monthly (Day of Week)\"]")
    public WebElement monthlyDayOfWeekOption;

    @FindBy(xpath = "(//input[@placeholder=\"Select\"])[3]")
    public WebElement workOrderStartTime;

    @FindBy(xpath = "(//button[@class=\"p-link\"=\"p-link\"])[32]")
    public WebElement decrementButton;

//For Daily Option

    @FindBy(xpath = "(//div[@aria-label=\"Select\"])[1]")
    public WebElement officialDayOptionsDropdown;

    @FindBy(xpath = "(//div[@aria-label=\"Select\"])[2]")
    public WebElement weekendOptionsDropdown;

    @FindBy(xpath = "//li[@aria-label=\"Ignore\"]")
    public WebElement ignoreOption;


    //For Weekly (Day Name of Week) Option

    @FindBy(xpath = "//div[text()=\"Select weekdays\"]")
    public WebElement selectWeekdaysDropdown;

    @FindBy(xpath = "(//div[@class=\"p-checkbox-box\"])[1]")
    public WebElement allWeekDays;

    @FindBy(xpath = "//span[text()=\"Monday\"]")
    public WebElement monday;

    @FindBy(xpath = "//span[text()=\"Tuesday\"]")
    public WebElement tuesday;

    @FindBy(xpath = "//span[text()=\"Wednesday\"]")
    public WebElement wednesday;

    @FindBy(xpath = "//span[text()=\"Thursday\"]")
    public WebElement thursday;

    @FindBy(xpath = "//span[text()=\"Friday\"]")
    public WebElement friday;

    @FindBy(xpath = "//span[text()=\"Saturday\"]")
    public WebElement saturday;

    @FindBy(xpath = "//span[text()=\"Sunday\"]")
    public WebElement sunday;



    //Monthly (Ordinal Day Of Month)

    @FindBy(xpath = "//span[text()=\"Day\"]")
    public WebElement ordinalDayOfMonthDropdown;

    @FindBy(xpath = "//li[text()=\"1st Day of Month\"]")
    public WebElement firstDayOfMonth;

    @FindBy(xpath = "//li[text()=\"2nd Day of Month\"]")
    public WebElement secondDayOfMonth;

    @FindBy(xpath = "//li[text()=\"3rd Day of Month\"]")
    public WebElement thirdDayOfMonth;

    @FindBy(xpath = "(//div[@class=\"p-checkbox-box\"])[1]")
    public WebElement selectAllMonthsCheckbox;

    @FindBy(xpath = "//span[text()=\"January\"]")
    public WebElement january;

    @FindBy(xpath = "//span[text()=\"February\"]")
    public WebElement february;

    @FindBy(xpath = "//span[text()=\"March\"]")
    public WebElement march;

    @FindBy(xpath = "//span[text()=\"April\"]")
    public WebElement april;

    @FindBy(xpath = "//span[text()=\"May\"]")
    public WebElement may;

    @FindBy(xpath = "//span[text()=\"June\"]")
    public WebElement june;

    @FindBy(xpath = "//span[text()=\"July\"]")
    public WebElement july;

    @FindBy(xpath = "//span[text()=\"August\"]")
    public WebElement august;

    @FindBy(xpath = "//span[text()=\"September\"]")
    public WebElement september;

    @FindBy(xpath = "//span[text()=\"October\"]")
    public WebElement october;

    @FindBy(xpath = "//span[text()=\"November\"]")
    public WebElement november;

    @FindBy(xpath = "//span[text()=\"December\"]")
    public WebElement december;

    //Monthly (Day Of Week)

    @FindBy(xpath = "//span[text()=\"Week\"]")
    public WebElement weekDropdown;

    @FindBy(xpath = "//li[text()=\"First\"]")
    public WebElement daysDropdown;

    @FindBy(xpath = "//li[text()=\"First\"]")
    public WebElement firstWeekOption;


    //Checklist

    @FindBy(xpath = "//button[@title=\"Add Check List\"]")
    public WebElement addCheckListButton;

    @FindBy(xpath = "(//div[@class=\"p-checkbox-box p-component\"])[2]")
    public WebElement selectCheckList;

    @FindBy(xpath = "(//button[@title=\"Submit\"])[1]")
    public WebElement submitMaintenancePlan;

    @FindBy(xpath = "(//button[@title=\"Submit\"])[2]")
    public WebElement submitChecklistButton;

    @FindBy(xpath = "//span[text()=\"Select a schedule\"]")
    public WebElement selectScheduleDropdown;

    @FindBy(xpath = "//li[@class=\"p-dropdown-item\"]")
    public WebElement selectScheduleOption;

    @FindBy(xpath = "(//button[@title=\"Submit\"])[2]")
    public WebElement submitScheduleButton;


    ///////

    @FindBy(xpath = "(//i[contains(@class, \"three-dots\")])[3]")
    public WebElement threeDots;

    @FindBy(xpath = "//span[text()=\"Edit\"]")
    public WebElement editButton;

    @FindBy(xpath = "//input[@name=\"name\"]")
    public WebElement editOpened;

    @FindBy(xpath = "//span[text()=\"Cancel\"]")
    public WebElement cancelButton;

    @FindBy(xpath = "//span[text()=\"Summary\"]")
    public WebElement summaryButton;

    @FindBy(xpath = "//span[text()=\"Upcoming\"]")
    public WebElement summaryOpened;

    @FindBy(xpath = "//span[text()=\"Documents\"]")
    public WebElement documentsButton;

    @FindBy(xpath = "//span[text()=\"Documents of the Plan\"]")
    public WebElement documentsOpened;

    @FindBy(xpath = "//span[text()=\"Duplicate\"]")
    public WebElement duplicateButton;

    //yes button is actually submit button for cancel
    @FindBy(xpath = "//i[@class=\"pi pi-check cursor-pointer p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2\"]")
    public WebElement yes;
    //no button is actually cancel button for cancel
    @FindBy(xpath = "//button[@aria-label=\"Close\"]")
    public WebElement no;

    @FindBy(xpath = "(//p[text()=\"This field is required\"])[1]")
    public WebElement requiredMessage;

    @FindBy(xpath = "(//p[text()=\"Field is required\"])[1]")
    public WebElement requiredMessage2;

    @FindBy(xpath = "//span[text()=\"Successful\"]")
    public WebElement successMessage;

    @FindBy(xpath = "//div[@aria-label=\"Select a schedule\"]")
    public WebElement relatedScheduleDropdown;

    @FindBy(xpath = "(//li[@class=\"p-dropdown-item\"])[1]")
    public WebElement relatedScheduleOption;


    //Scope Selection
    @FindBy(xpath = "(//div[@class=\"p-radiobutton-box\"])[7]")
    public WebElement locationScopeRadioButton;

    @FindBy(xpath = "(//button[@aria-label=\"Filter\"])[2]")
    public WebElement addScopeButton;

    @FindBy(xpath = "(//div[@class=\"p-checkbox p-component\"])[2]")
    public WebElement locationCheckbox;

    @FindBy(xpath = "(//div[@class=\"p-radiobutton-box\"])[8]")
    public WebElement systemScopeRadioButton;

    @FindBy(xpath = "(//div[@class=\"p-checkbox p-component\"])[2]")
    public WebElement systemCheckbox;


    @FindBy(xpath = "(//div[@class=\"p-radiobutton-box\"])[6]")
    public WebElement componentScopeRadioButton;

    @FindBy(id = "types")
    public WebElement selectTypeDropdown;

    @FindBy(xpath = "(//li[@class=\"p-dropdown-item Type\"])[4]")
    public WebElement selectTypeOption;

    @FindBy(xpath = "//button[text()=\"Search\"]")
    public WebElement searchComponentButton;

    @FindBy(xpath = "(//div[@class=\"p-checkbox p-component\"])[2]")
    public WebElement componentScopeOption;

    @FindBy(xpath = "(//button[@aria-label=\"Close\"])[2]")
    public WebElement closeScheduler;

    @FindBy(xpath = "//td[text()=\"zamanlayıcı\"]")
    public WebElement createdScheduler;

    @FindBy(xpath = "//td[contains(text(), \"denemeeeujhg Copy\")]")
    public WebElement createdCheckList;







    public WebElement getWebElement(String element) {
        switch (element) {

            case "addButton":
                return addButton;
            case "generalTab":
                return generalTab;
            case "schedulerTab":
                return schedulerTab;
            case "checkListTab":
                return checkListTab;
            case "spareTab":
                return spareTab;
            case "nameInput":
                return nameInput;
            case "workflowDropdown":
                return workflowDropdown;
            case "workflowOption":
                return workflowOption;
            case "maintenanceTypeDropdown":
                return maintenanceTypeDropdown;
            case "maintenanceTypeOption":
                return maintenanceTypeOption;
            case "categoryDropdown":
                return categoryDropdown;
            case "categoryOption":
                return categoryOption;
            case "startDate":
                return startDate;
            case "endDate":
                return endDate;
            case "endDateInput":
                return endDateInput;
            case "todayButton":
                return todayButton;
            case "nextButton":
                return nextButton;
            case "twoThousandTwentyFour":
                return twoThousandTwentyFour;
            case "twoThousandTwentyFive":
                return twoThousandTwentyFive;
            case "twoThousandTwentyEight":
                return twoThousandTwentyEight;
            case "januaryCalendar":
                return januaryCalendar;
            case "endDateOption":
                return endDateOption;
            case "priorityDropdown":
                return priorityDropdown;
            case "priorityOption":
                return priorityOption;
            case "addScheduleButton":
                return addScheduleButton;
            case "definitionInput":
                return definitionInput;
            case "recurrencePeriodDropdown":
                return recurrencePeriodDropdown;
            case "dailyOption":
                return dailyOption;
            case "weeklyDayNameOfWeekOption":
                return weeklyDayNameOfWeekOption;
            case "monthlyOrdinalDayOfMonthOption":
                return monthlyOrdinalDayOfMonthOption;
            case "monthlyDayOfWeekOption":
                return monthlyDayOfWeekOption;
            case "workOrderStartTime":
                return workOrderStartTime;
            case "decrementButton":
                return decrementButton;
            case "officialDayOptionsDropdown":
                return officialDayOptionsDropdown;
            case "weekendOptionsDropdown":
                return weekendOptionsDropdown;
            case "ignoreOption":
                return ignoreOption;
            case "selectWeekdaysDropdown":
                return selectWeekdaysDropdown;
            case "allWeekDays":
                return allWeekDays;
            case "monday":
                return monday;
            case "tuesday":
                return tuesday;
            case "wednesday":
                return wednesday;
            case "thursday":
                return thursday;
            case "friday":
                return friday;
            case "saturday":
                return saturday;
            case "sunday":
                return sunday;
            case "ordinalDayOfMonthDropdown":
                return ordinalDayOfMonthDropdown;
            case "firstDayOfMonth":
                return firstDayOfMonth;
            case "secondDayOfMonth":
                return secondDayOfMonth;
            case "thirdDayOfMonth":
                return thirdDayOfMonth;
            case "selectAllMonthsCheckbox":
                return selectAllMonthsCheckbox;
            case "january":
                return january;
            case "february":
                return february;
            case "march":
                return march;
            case "april":
                return april;
            case "may":
                return may;
            case "june":
                return june;
            case "july":
                return july;
            case "august":
                return august;
            case "september":
                return september;
            case "october":
                return october;
            case "november":
                return november;
            case "december":
                return december;
            case "weekDropdown":
                return weekDropdown;
            case "daysDropdown":
                return daysDropdown;
            case "firstWeekOption":
                return firstWeekOption;
            case "addCheckListButton":
                return addCheckListButton;
            case "selectCheckList":
                return selectCheckList;
            case "submitMaintenancePlan":
                return submitMaintenancePlan;
            case "submitChecklistButton":
                return submitChecklistButton;
            case "selectScheduleDropdown":
                return selectScheduleDropdown;
            case "selectScheduleOption":
                return selectScheduleOption;
            case "submitScheduleButton":
                return submitScheduleButton;
            case "threeDots":
                return threeDots;
            case "editButton":
                return editButton;
            case "editOpened":
                return editOpened;
            case "cancelButton":
                return cancelButton;
            case "summaryButton":
                return summaryButton;
            case "summaryOpened":
                return summaryOpened;
            case "documentsButton":
                return documentsButton;
            case "documentsOpened":
                return documentsOpened;
            case "duplicateButton":
                return duplicateButton;
            case "yes":
                return yes;
            case "no":
                return no;
            case "requiredMessage":
                return requiredMessage;
            case "requiredMessage2":
                return requiredMessage2;
            case "successMessage":
                return successMessage;
            case "relatedScheduleDropdown":
                return relatedScheduleDropdown;
            case "relatedScheduleOption":
                return relatedScheduleOption;
            case "locationScopeRadioButton":
                return locationScopeRadioButton;
            case "addScopeButton":
                return addScopeButton;
            case "locationCheckbox":
                return locationCheckbox;
            case "systemScopeRadioButton":
                return systemScopeRadioButton;
            case "systemCheckbox":
                return systemCheckbox;
            case "componentScopeRadioButton":
                return componentScopeRadioButton;
            case "selectTypeDropdown":
                return selectTypeDropdown;
            case "selectTypeOption":
                return selectTypeOption;
            case "searchComponentButton":
                return searchComponentButton;
            case "componentScopeOption":
                return componentScopeOption;
            case "closeScheduler":
                return closeScheduler;
            case "createdScheduler":
                return createdScheduler;
            case "createdCheckList":
                return createdCheckList;



        }
        return null;
    }
}

