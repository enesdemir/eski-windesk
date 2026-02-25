package Pages._4_Material_Warehouse;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;
public class MW_Resource extends Parent{
    public MW_Resource(){PageFactory.initElements(GWD.getDriver(), this);}

    @FindBy(xpath = "//button[@title='Add MW_Resource']")
    public WebElement AddResourceBtn;
    @FindBy(id = "ClientResourceFormNameInputText")
    public WebElement nameInp;
    @FindBy(id = "ClientResourceFormTagChips")
    public WebElement TagInp;
    @FindBy(xpath = "//div[text()='Select Category']")
    public WebElement CategoryDropdown;
    @FindBy(id = "ClientResourceFormDescriptionInputText")
    public WebElement DescriptionInp;
    @FindBy(xpath = "//span[text()='Select Location Type']")
    public WebElement LocationDropdown;
    @FindBy(id = "ClientResourceFormAmountInputText")
    public WebElement AmountInp;
    @FindBy(xpath = "//button[@aria-label='Cancel']")
    public WebElement CancelBtn;
    @FindBy(xpath = "//button[@title='Submit']")
    public WebElement AddBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseBtn;
    @FindBy(id = "pr_id_1157_content_1")
    public WebElement ImagesPage;
    @FindBy(id = "pr_id_1157_content_2")
    public WebElement DocumentsPage;
    @FindBy(xpath = "//span[text()='Choose']")
    public WebElement ChooseImgBtn;
    @FindBy(xpath = "//div[@class='p-fileupload-buttonbar']")
    public WebElement CancelImgBtn;
    @FindBy(xpath = "//span[text()='Choose']")
    public WebElement ChooseDocBtn;
    @FindBy(xpath = "//div[@class='p-fileupload-buttonbar']")
    public WebElement CancelDocBtn;
    @FindBy(xpath = "//button[@title='Import']")
    public WebElement ImportBtn;
    @FindBy(xpath = "//button[@title='Export']")
    public WebElement ExportBtn;
    @FindBy(xpath = "//button[@title='Advance Search']")
    public WebElement AdvanceSearchBtn;
    @FindBy(xpath = "//input[@placeholder='Search']")
    public WebElement SearchInp;
    @FindBy(css = "button[style=\"border-radius: 50%; right: 2vh;\"]")
    public WebElement SearchBtn;
    @FindBy(css = "button[style=\"border-radius: 50%; right: 1vh;\"]")
    public WebElement FilterBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseSearchBtn;
    //Sorting
    @FindBy(xpath = "(//span[contains(@data-pc-section, 'sort')])[1]")
    public WebElement NameSort;
    @FindBy(xpath = "(//span[contains(@data-pc-section, 'sort')])[2]")
    public WebElement SapCodeSort;
    @FindBy(xpath = "(//span[contains(@data-pc-section, 'sort')])[3]")
    public WebElement LocationSort;
    @FindBy(xpath = "(//span[contains(@data-pc-section, 'sort')])[4]")
    public WebElement CountSort;
    @FindBy(xpath = "(//span[contains(@data-pc-section, 'sort')])[5]")
    public WebElement CategorySort;
    //Filtering
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[1]")
    public WebElement NameFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[2]")
    public WebElement SapCodeFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[3]")
    public WebElement LocationFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[4]")
    public WebElement CountFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[5]")
    public WebElement CategoryFilter;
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
    @FindBy(xpath = "//span[@class='p-button-icon p-c pi pi-ellipsis-v']")
    public WebElement MoreColBtn;
    @FindBy(xpath = "//div[text()='Select Column']")
    public WebElement SelectColDropdown;
    @FindBy(xpath = "(//div[@class='p-checkbox-box'])[1]")
    public WebElement SelectAllColCheckbox;
    @FindBy(xpath = "(//div[@class='p-checkbox-box'])[2]")
    public WebElement SelectNameColCheckbox;
    @FindBy(xpath = "(//div[@class='p-checkbox-box'])[3]")
    public WebElement SelectCreatedByColCheckbox;
    @FindBy(xpath = "(//div[@class='p-checkbox-box'])[4]")
    public WebElement SelectCreatedOnColCheckbox;
    @FindBy(xpath = "(//div[@class='p-checkbox-box'])[5]")
    public WebElement SelectCategoryCheckbox;
    @FindBy(xpath = "(//div[@class='p-checkbox-box'])[6]")
    public WebElement SelectDescriptionCheckbox;
    @FindBy(xpath = "(//div[@class='p-checkbox-box'])[7]")
    public WebElement SelectCountCheckbox;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseMoreColBtn;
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
            case "AddResourceBtn": return AddResourceBtn;
            case "nameInp": return nameInp;
            case "TagInp": return TagInp;
            case "CategoryDropdown": return CategoryDropdown;
            case "DescriptionInp": return DescriptionInp;
            case "LocationDropdown": return LocationDropdown;
            case "AmountInp": return AmountInp;
            case "CancelBtn": return CancelBtn;
            case "AddBtn": return AddBtn;
            case "CloseBtn": return CloseBtn;
            case "ImagesPage": return ImagesPage;
            case "DocumentsPage": return DocumentsPage;
            case "ChooseImgBtn": return ChooseImgBtn;
            case "CancelImgBtn": return CancelImgBtn;
            case "ChooseDocBtn": return ChooseDocBtn;
            case "CancelDocBtn": return CancelDocBtn;
            case "ImportBtn": return ImportBtn;
            case "ExportBtn": return ExportBtn;
            case "AdvanceSearchBtn": return AdvanceSearchBtn;
            case "SearchInp": return SearchInp;
            case "SearchBtn": return SearchBtn;
            case "FilterBtn": return FilterBtn;
            case "CloseSearchBtn": return CloseSearchBtn;
            case "NameSort": return NameSort;
            case "SapCodeSort": return SapCodeSort;
            case "LocationSort": return LocationSort;
            case "CountSort": return CountSort;
            case "CategorySort": return CategorySort;
            case "NameFilter": return NameFilter;
            case "SapCodeFilter": return SapCodeFilter;
            case "LocationFilter": return LocationFilter;
            case "CountFilter": return CountFilter;
            case "CategoryFilter": return CategoryFilter;
            case "editDeleteBtn": return editDeleteBtn;
            case "CL_DeleteBtn": return CL_DeleteBtn;
            case "NoDeleteBtn": return NoDeleteBtn;
            case "YesDeleteBtn": return YesDeleteBtn;
            case "CL_EditBtn": return CL_EditBtn;
            case "MoreColBtn": return MoreColBtn;
            case "SelectColDropdown": return SelectColDropdown;
            case "SelectAllColCheckbox": return SelectAllColCheckbox;
            case "SelectNameColCheckbox": return SelectNameColCheckbox;
            case "SelectCreatedByColCheckbox": return SelectCreatedByColCheckbox;
            case "SelectCreatedOnColCheckbox": return SelectCreatedOnColCheckbox;
            case "SelectCategoryCheckbox": return SelectCategoryCheckbox;
            case "SelectDescriptionCheckbox": return SelectDescriptionCheckbox;
            case "SelectCountCheckbox": return SelectCountCheckbox;
            case "CloseMoreColBtn": return CloseMoreColBtn;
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
