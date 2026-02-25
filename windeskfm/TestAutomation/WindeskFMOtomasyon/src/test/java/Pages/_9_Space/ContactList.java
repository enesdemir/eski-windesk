package Pages._9_Space;


import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;
public class ContactList extends Parent{
    public ContactList (){PageFactory.initElements(GWD.getDriver(), this);}

    @FindBy(xpath = "//button[@title='Add Contact']")
    public WebElement AddContactBtn;
    //Add Contact Form
    @FindBy(xpath = "//input[@name='email']")
    public WebElement EmailInput;
    //Dropdown and its options
    @FindBy(xpath = "//div[text()='Select Category']")
    public WebElement SelectCategoryDropdown;
    @FindBy(xpath = "//div[@class='p-treeselect-filter-container']")
    public WebElement SearchCategoryWithinDropdown;
    @FindBy(xpath = "//span[text()=' Support Roles']")
    public WebElement SupportRolesOpt;
    @FindBy(xpath = "//span[text()=' Professional Support Staff']")
    public WebElement ProfSupStaffOpt;
    @FindBy(xpath = "//span[text()=' Consultant']")
    public WebElement ConsultantOpt;
    @FindBy(xpath = "//span[text()=' Procurement Roles']")
    public WebElement ProcurementOpt;
    @FindBy(xpath = "//span[text()=' Manufacturer']")
    public WebElement ManufacturerOpt;
    @FindBy(xpath = "//span[text()=' Distributor']")
    public WebElement DistributorOpt;
    //Add Contact Form Continue
    @FindBy(xpath = "//input[@name='company']")
    public WebElement CompanyInp;
    @FindBy(xpath = "//input[@name='phone']")
    public WebElement PhoneInp;
    @FindBy(xpath = "//input[@name='department']")
    public WebElement DepartmentInp;
    @FindBy(xpath = "//input[@name='organizationCode']")
    public WebElement OrganizationCodeInp;
    @FindBy(xpath = "//input[@name='givenName']")
    public WebElement GivenNameInp;
    @FindBy(xpath = "//input[@name='familyName']")
    public WebElement FamilyNameInp;
    @FindBy(xpath = "//input[@name='street']")
    public WebElement StreetInp;
    @FindBy(xpath = "//input[@name='postalBox']")
    public WebElement PostalBoxInp;
    @FindBy(xpath = "//input[@name='town']")
    public WebElement TownInp;
    @FindBy(xpath = "//input[@name='stateRegion']")
    public WebElement StateRegionInp;
    @FindBy(xpath = "//input[@name='postalCode']")
    public WebElement PostalCodeInp;
    @FindBy(xpath = "//input[@name='country']")
    public WebElement CountryInp;
    @FindBy(xpath = "//input[@placeholder='Press Enter to add tag']")
    public WebElement TagInp;
    @FindBy(xpath = "//input[@name='description']")
    public WebElement DescriptionInp;
    @FindBy(xpath = "//span[text()='Select Person']")
    public WebElement SelectPersonDropdown;
    @FindBy(xpath = "//button[@aria-label='Cancel']")
    public WebElement CancelBtn;
    @FindBy(xpath = "//button[@aria-label='Add']")
    public WebElement AddBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseBtn;
    //Import - Export
    @FindBy(xpath = "//button[@title='Import']")
    public WebElement ImportBtn;
    @FindBy(xpath = "//button[@title='Export']")
    public WebElement ExportBtn;
    //Search
    @FindBy(xpath = "//button[@title='Advance Search']")
    public WebElement AdvancedSearchBtn;
    @FindBy(xpath = "//input[@placeholder='Search']")
    public WebElement SearchInput;
    @FindBy(css = "button[style=\"border-radius: 50%; right: 1vh;\"]")
    public WebElement ClearBtn;
    @FindBy(css = "button[style=\"border-radius: 50%; right: 2vh;\"]")
    public WebElement SearchBtn;
    //@FindBy(css = "button[style=\"border-radius: 50%; right: 1vh;\"]")
    //public WebElement FilterBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseSearchBtn;
    //Table
    @FindBy(xpath = "(//div[@class='p-checkbox-box p-component'])[1]")
    public WebElement CheckAllBox;
    //Sorting
    @FindBy(xpath = "(//*[@class='p-icon p-sortable-column-icon'])[1]")
    public WebElement EmailSort;
    @FindBy(xpath = "(//*[@class='p-icon p-sortable-column-icon'])[2]")
    public WebElement NameSort;
    @FindBy(xpath = "(//*[@class='p-icon p-sortable-column-icon'])[3]")
    public WebElement SurnameSort;
    @FindBy(xpath = "(//*[@class='p-icon p-sortable-column-icon'])[4]")
    public WebElement PhoneSort;
    @FindBy(xpath = "(//*[@class='p-icon p-sortable-column-icon'])[5]")
    public WebElement CompanySort;
    @FindBy(xpath = "(//*[@class='p-icon p-sortable-column-icon'])[6]")
    public WebElement DescriptionSort;
   // @FindBy(xpath = "(//span[contains(@class, 'sortable')])[3]")
   // public WebElement SapCodeSort;
   // @FindBy(xpath = "(//span[contains(@class, 'sortable')])[4]")
   //public WebElement CategorySort;
   //@FindBy(xpath = "(//span[contains(@class, 'sortable')])[5]")
   //public WebElement SpareCntSort;
   //@FindBy(xpath = "(//span[contains(@class, 'sortable')])[6]")
   //public WebElement MeasureUnitSort;

    //Filtering
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[1]")
    public WebElement EmailFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[2]")
    public WebElement NameFilter;

    @FindBy(xpath = "(//button[contains(@class, 'filter')])[3]")
    public WebElement SurnameFilter;

    @FindBy(xpath = "(//button[contains(@class, 'filter')])[4]")
    public WebElement PhoneFilter;

    @FindBy(xpath = "(//button[contains(@class, 'filter')])[5]")
    public WebElement CompanyFilter;

    @FindBy(xpath = "(//button[contains(@class, 'filter')])[6]")
    public WebElement DescriptionFilter;

    //@FindBy(xpath = "(//button[contains(@class, 'filter')])[3]")
    //public WebElement SapCodeFilter;
    //@FindBy(xpath = "(//button[contains(@class, 'filter')])[4]")
    //public WebElement CategoryFilter;
    //@FindBy(xpath = "(//button[contains(@class, 'filter')])[5]")
    //public WebElement SpareCntFilter;
    //@FindBy(xpath = "(//button[contains(@class, 'filter')])[6]")
    //public WebElement MeasurementUnitFilter;

    @FindBy(xpath = "//span[@class='p-button-icon p-c pi pi-ellipsis-v']")
    public WebElement MoreColumnsDot;
    @FindBy(xpath = "//div[text()='Select Column']")
    public WebElement SelectColDropdown;
    @FindBy(xpath = "//span[text()='Tag']")
    public WebElement TagColumn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseMoreCol;

    //Edit-Delete Button
    @FindBy(xpath = "(//i[contains(@class, 'dots')])[1]")
    public WebElement editDeleteBtn;
    @FindBy(xpath = "//span[text()='Edit']")
    public WebElement EditBtn;
    @FindBy(xpath = "//span[text()='Delete']")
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
            case "AddContactBtn":
                return AddContactBtn;
            case "EmailInput":
                return EmailInput;
            case "SelectCatDropdown":
                return SelectCategoryDropdown;
            case "SearchWithinDropdown":
                return SearchCategoryWithinDropdown;
            case "SupportRolesOpt":
                return SupportRolesOpt;
            case "ProfSupStaffOpt":
                return ProfSupStaffOpt;
            case "ConsultantOpt":
                return ConsultantOpt;
            case "ProcurementOpt":
                return ProcurementOpt;
            case "ManufacturerOpt":
                return ManufacturerOpt;
            case "DistributorOpt":
                return DistributorOpt;
            case "CompanyInp":
                return CompanyInp;
            case "PhoneInp":
                return PhoneInp;
            case "DepartmentInp":
                return DepartmentInp;
            case "OrganizationCodeInp":
                return OrganizationCodeInp;
            case "GivenNameInp":
                return GivenNameInp;
            case "FamilyNameInp":
                return FamilyNameInp;
            case "StreetInp":
                return StreetInp;
            case "PostalBoxInp":
                return PostalBoxInp;
            case "TownInp":
                return TownInp;
            case "StateRegionInp":
                return StateRegionInp;
            case "PostalCodeInp":
                return PostalCodeInp;
            case "CountryInp":
                return CountryInp;
            case "TagInp":
                return TagInp;
            case "DescriptionInp":
                return DescriptionInp;
            case "SelectPersonDropdown":
                return SelectPersonDropdown;
            case "CancelBtn":
                return CancelBtn;
            case "AddBtn":
                return AddBtn;
            case "CloseBtn":
                return CloseBtn;
            case "ImportBtn":
                return ImportBtn;
            case "ExportBtn":
                return ExportBtn;
            case "AdvancedSearchBtn":
                return AdvancedSearchBtn;
            case "SearchInput":
                return SearchInput;
            case "ClearBtn":
                return ClearBtn;
            case "SearchBtn":
                return SearchBtn;
            //case "FilterBtn":
               // return FilterBtn;
            case "CloseSearchBtn":
                return CloseSearchBtn;
            case "CheckAllBox":
                return CheckAllBox;
            case "EmailSort":
                return EmailSort;
            case "NameSort":
                return NameSort;
            case "SurnameSort":
                return SurnameSort;
            case "PhoneSort":
                return PhoneSort;
            case "CompanySort":
                return CompanySort;
            case "DescriptionSort":
                return DescriptionSort;
            /*case "SapCodeSort":
                return SapCodeSort;
            case "CategorySort":
                return CategorySort;
            case "SpareCntSort":
                return SpareCntSort;
            case "MeasureUnitSort":
                return MeasureUnitSort;*/
            case "EmailFilter":
                return EmailFilter;
            case "NameFilter":
                return NameFilter;
            case "SurnameFilter":
                return SurnameFilter;
            case "PhoneFilter":
                return PhoneFilter;
            case "CompanyFilter":
                return CompanyFilter;
            case "DescriptionFilter":
                return DescriptionFilter;
            /*case "SapCodeFilter":
                return SapCodeFilter;
            case "CategoryFilter":
                return CategoryFilter;
            case "SpareCntFilter":
                return SpareCntFilter;
            case "MeasurementUnitFilter":
                return MeasurementUnitFilter;*/
            case "MoreColumnsDot":
                return MoreColumnsDot;
            case "SelectColDropdown":
                return SelectColDropdown;
            case "TagColumn":
                return TagColumn;
            case "CloseMoreCol":
                return CloseMoreCol;
            case "editDeleteBtn":
                return editDeleteBtn;
            case "EditBtn":
                return EditBtn;
            case "DeleteBtn":
                return DeleteBtn;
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
