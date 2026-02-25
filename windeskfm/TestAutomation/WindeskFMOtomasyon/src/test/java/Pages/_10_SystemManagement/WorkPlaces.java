package Pages._10_SystemManagement;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;
public class WorkPlaces extends Parent{
    public WorkPlaces(){PageFactory.initElements(GWD.getDriver(), this);}
    //WorkSpaceList Page
    @FindBy(xpath = "//span[text()='Work Space List']")
    public WebElement WorkSpaceListPage;
    @FindBy(xpath = "//button[@title='Import']")
    public WebElement ImportBtn;
    @FindBy(xpath = "//button[@title='Export']")
    public WebElement ExportBtn;
    @FindBy(xpath = "//button[@title='Add Work Space']")
    public WebElement AddBtn;
        //Add Item Form
        @FindBy(xpath = "//span[text()='Select Category']")
        public WebElement CategoryDropdown;
            @FindBy(xpath = "//li[@aria-label='Cleaning Service']")
            public WebElement CleaningServiceOpt;//li[@aria-label='Cleaning Service']
            @FindBy(xpath = "//li[@aria-label='Software Support Service']")
            public WebElement SoftwareSupportServiceOpt;
        @FindBy(xpath = "//input[@name='name']")
        public WebElement NameInp;
        @FindBy(xpath = "//div[text()='Select Workflows']")
        public WebElement WorkflowsDropdown;
        @FindBy(xpath = "//input[@placeholder='Press Enter to add tag']")
        public WebElement TagInp;
        @FindBy(xpath = "//span[text()='Select Time Zone']")
        public WebElement TimeZoneDropdown;
        @FindBy(xpath = "//span[text()='Cancel']")
        public WebElement CancelButton;
        @FindBy(xpath = "//span[text()='Add']")
        public WebElement AddButton;
        @FindBy(xpath = "//button[@aria-label='Close']")
        public WebElement CloseButton;

    @FindBy(xpath = "(//div[@role='checkbox'])[1]")
    public WebElement selectAllCheckbox;
    @FindBy(xpath = "(//*[contains(@class,'p-icon p-sortable-column-icon')])[1]")
    public WebElement NameSort;
    @FindBy(xpath = "(//*[contains(@class,'p-icon p-sortable-column-icon')])[2]")
    public WebElement TypeSort;
    @FindBy(xpath = "(//*[contains(@class,'p-icon p-sortable-column-icon')])[3]")
    public WebElement CategorySort;
    @FindBy(xpath = "(//*[contains(@class,'p-icon p-sortable-column-icon')])[4]")
    public WebElement OwnerSort;
    @FindBy(xpath = "(//*[contains(@class,'p-icon p-sortable-column-icon')])[5]")
    public WebElement CreatedTimeSort;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[1]")
    public WebElement NameFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[2]")
    public WebElement TypeFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[3]")
    public WebElement CategoryFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[4]")
    public WebElement OwnerFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[5]")
    public WebElement CreatedTimeFilter;
    @FindBy(xpath = "(//button[@class='p-button p-component p-button-text p-button-info p-button-lg p-button-icon-only'])[1]")
    public WebElement SelectBtn;
    @FindBy(xpath = "(//span[@class='p-button-icon p-c pi pi-thumbs-up-fill'])[1]")
    public WebElement FilledDefault;
    @FindBy(xpath = "(//span[@class='p-button-icon p-c pi pi-thumbs-up'])[1]")
    public WebElement NotFilledDefault;
    @FindBy(xpath = "(//span[@class='p-button-icon p-c pi pi-bookmark'])[1]")
    public WebElement Pin;
    @FindBy(xpath = "(//i[@class='pi pi-ellipsis-h cursor-pointer three-dots text-0'])[1]")
    public WebElement threeDots;
    @FindBy(xpath = "(//a[@class='p-menuitem-link'])[1]")
    public WebElement EditBtn;
    @FindBy(xpath = "//span[text()='Delete']")
    public WebElement DeleteBtn;
    @FindBy(xpath = "//div[@aria-label='Select Category']")
    public WebElement EditCategoryDropdown;
    @FindBy(xpath = "//button[@aria-label='Add']")
    public WebElement AddCategoryBtn;
    @FindBy(xpath = "//input[@name='name']")
    public WebElement EditNameInp;
    @FindBy(xpath = "//input[@placeholder='Press Enter to add tag']")
    public WebElement EditTagInp;
    @FindBy(xpath = "//span[text()='Deactivate']")
    public WebElement DeactivateBtn;
    @FindBy(xpath = "//span[text()='Archive']")
    public WebElement ArchiveBtn;
    @FindBy(xpath = "//button[@aria-label='Cancel']")
    public WebElement CancelBtn;
    @FindBy(xpath = "//button[@aria-label='Save']")
    public WebElement SaveBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseBtn;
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


        //DMN page
    @FindBy(xpath = "//span[text()='DMN']")
    public WebElement DMNPage;
    @FindBy(xpath = "//button[@title='Add Dmn']")
    public WebElement AddDmnBtn;
        @FindBy(xpath = "//input[@name='name']")
        public WebElement DMN_NameInp;
    @FindBy(xpath = "//button[@aria-label='Cancel']")
    public WebElement DMN_CancelBtn;
    @FindBy(xpath = "//span[text()='Add']")
    public WebElement DMN_AddBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement DMN_CloseBtn;
    @FindBy(xpath = "(//i[contains(@class, 'dots')])[1]")
    public WebElement DMN_EditDeleteBtn;
    @FindBy(xpath = "//span[text()='Edit']")
    public WebElement DMN_EditBtn;
    @FindBy(xpath = "//span[text()='Cancel']")
    public WebElement DMN_EditCancelBtn;
    @FindBy(xpath = "//span[text()='Save']")
    public WebElement DMN_EditSaveBtn;
    @FindBy(xpath = "//span[text()='Delete']")
    public WebElement DMN_DeleteBtn;
    @FindBy(xpath = "//button[@aria-label='No']")
    public WebElement DMN_NoDeleteBtn;
    @FindBy(xpath = "//button[@aria-label='Yes']")
    public WebElement DMN_YesDeleteBtn;




    //Task Types Page
    @FindBy(xpath = "//span[text()='Task Types']")
    public WebElement TaskTypesPage;
    @FindBy(xpath = "//span[text()='Add Task Type Template']")
    public WebElement AddTaskTypeBtn;


    @FindBy(xpath = "//input[@placeholder='Task Type Template Name']")
    public WebElement TemplateName;
    @FindBy(xpath = "//button[@aria-label='Save']")
    public WebElement TT_SaveBtn;
    @FindBy(xpath = "(//i[contains(@class, 'dots')])[1]")
    public WebElement TT_EditDeleteBtn;
    @FindBy(xpath = "//span[text()='Edit']")
    public WebElement TT_EditBtn;
    @FindBy(xpath = "//span[text()='Delete']")
    public WebElement TT_DeleteBtn;

    //WorkOrderClassifications

    @FindBy(xpath = "//span[text()='Work Order Classifications']")
    public WebElement WorkOrderPage;
    @FindBy(xpath = "//input[@placeholder='Search']")
    public WebElement WO_SearchInp;

    public WebElement getWebElement(String element) {
        switch (element) {
            // Work Space List Page
            case "WorkSpaceListPage":
                return WorkSpaceListPage;
            case "ImportBtn":
                return ImportBtn;
            case "ExportBtn":
                return ExportBtn;
            case "AddBtn":
                return AddBtn;
            case "CategoryDropdown":
                return CategoryDropdown;
            case "CleaningServiceOpt":
                return CleaningServiceOpt;
            case "SoftwareSupportServiceOpt":
                return SoftwareSupportServiceOpt;
            // Add Item Form
            case "NameInp":
                return NameInp;
            case "WorkflowsDropdown":
                return WorkflowsDropdown;
            case "TagInp":
                return TagInp;
            case "TimeZoneDropdown":
                return TimeZoneDropdown;
            case "CancelButton":
                return CancelButton;
            case "AddButton":
                return AddButton;
            case "CloseButton":
                return CloseButton;
            case "selectAllCheckbox":
                return selectAllCheckbox;
            // Sorting and Filtering
            case "NameSort":
                return NameSort;
            case "TypeSort":
                return TypeSort;
            case "CategorySort":
                return CategorySort;
            case "OwnerSort":
                return OwnerSort;
            case "CreatedTimeSort":
                return CreatedTimeSort;
            case "NameFilter":
                return NameFilter;
            case "TypeFilter":
                return TypeFilter;
            case "CategoryFilter":
                return CategoryFilter;
            case "OwnerFilter":
                return OwnerFilter;
            case "CreatedTimeFilter":
                return CreatedTimeFilter;
            // Other Buttons and Icons
            case "SelectBtn":
                return SelectBtn;
            case "FilledDefault":
                return FilledDefault;
            case "NotFilledDefault":
                return NotFilledDefault;
            case "Pin":
                return Pin;
            case "threeDots":
                return threeDots;
            case "EditBtn":
                return EditBtn;
            case "DeleteBtn":
                return DeleteBtn;
            case "EditCategoryDropdown":
                return EditCategoryDropdown;
            case "AddCategoryBtn":
                return AddCategoryBtn;
            case "EditNameInp":
                return EditNameInp;
            case "EditTagInp":
                return EditTagInp;
            case "DeactivateBtn":
                return DeactivateBtn;
            case "ArchiveBtn":
                return ArchiveBtn;
            case "CancelBtn":
                return CancelBtn;
            case "SaveBtn":
                return SaveBtn;
            case "CloseBtn":
                return CloseBtn;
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
            // DMN Page
            case "DMNPage":
                return DMNPage;
            case "AddDmnBtn":
                return AddDmnBtn;
            case "DMN_NameInp":
                return DMN_NameInp;
            case "DMN_CancelBtn":
                return DMN_CancelBtn;
            case "DMN_AddBtn":
                return DMN_AddBtn;
            case "DMN_CloseBtn":
                return DMN_CloseBtn;
            case "DMN_EditDeleteBtn":
                return DMN_EditDeleteBtn;
            case "DMN_EditBtn":
                return DMN_EditBtn;
            case "DMN_EditCancelBtn":
                return DMN_EditCancelBtn;
            case "DMN_EditSaveBtn":
                return DMN_EditSaveBtn;
            case "DMN_DeleteBtn":
                return DMN_DeleteBtn;
            case "DMN_NoDeleteBtn":
                return DMN_NoDeleteBtn;
            case "DMN_YesDeleteBtn":
                return DMN_YesDeleteBtn;
            // Task Types Page
            case "TaskTypesPage":
                return TaskTypesPage;
            case "AddTaskTypeBtn":
                return AddTaskTypeBtn;
            case "TemplateName":
                return TemplateName;
            case "TT_SaveBtn":
                return TT_SaveBtn;
            case "TT_EditDeleteBtn":
                return TT_EditDeleteBtn;
            case "TT_EditBtn":
                return TT_EditBtn;
            case "TT_DeleteBtn":
                return TT_DeleteBtn;
            // Work Order Classifications
            case "WorkOrderPage":
                return WorkOrderPage;
            case "WO_SearchInp":
                return WO_SearchInp;
        }
        return null;
    }
}
