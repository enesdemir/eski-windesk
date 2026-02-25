package Pages._4_Material_Warehouse;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class Material extends Parent {
    public Material() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    //Add Item Form
    @FindBy(css = "button[style=\"background-color: rgb(88, 151, 240);\"]")
    public WebElement AddItemBtn;
    @FindBy(xpath= "//span[text()='Form']")
    public WebElement FormTitle;
    @FindBy(xpath= "//span[text()='Images']")
    public WebElement ImagesTitle;
    @FindBy(xpath= "//span[text()='Documents']")
    public WebElement DocumentsTitle;
    @FindBy(id = "ClientSpareFormSpareNameInputText")
    public WebElement SpareNameInp;
    @FindBy(id = "ClientSpareFormSpareNameErrorMsg")
    public WebElement SpareNameErrorMsg;
    @FindBy(id = "ClientSpareFormTagChips")
    public WebElement TagInp;
    @FindBy(id = "ClientSpareFormTagErorMsg")
    public WebElement TagErrorMsg;
    @FindBy(id = "ClientSpareFormTagNumberInputText")
    public WebElement TagNumberInp;
    @FindBy(id = "ClientSpareFormTagNumberErrorMsg")
    public WebElement TagNumberErrorMsg;
    @FindBy(xpath="//div[@aria-label='Select Category']")
    public WebElement SelectCatDropdown;
    @FindBy(xpath="//div[@aria-label='Select Type']")
    public WebElement SelectTypeDropdown;
    @FindBy(id="ClientSpareFormDescriptionInputText")
    public WebElement descriptionInp;
    @FindBy(xpath="//div[@aria-label='Select Person']")
    public WebElement SuppliersInp;
    @FindBy(id="ClientSpareFormSpareAmountInputText")
    public WebElement SpareAmountInp;
    @FindBy(id="ClientSpareFormSparePartNumberInputText")
    public WebElement SparePartNoInp;
    @FindBy(id="ClientSpareFormSpareSetNumberInputText")
    public WebElement SpareSetNoInp;
    @FindBy(xpath="//div[@aria-label='Select Location Type']")
    public WebElement LocationTypeInp;
    //Under Images
    @FindBy(xpath="//span[text()='Choose']")
    public WebElement ChooseImgBtn;
    @FindBy(xpath="//span[text()='Choose']")
    public WebElement ChooseDocBtn;
    @FindBy(id="ClientSpareFormFooterAddCancelBtn")
    public WebElement CancelAddItem;
    @FindBy(id="ClientSpareFormFooterAddBtn")
    public WebElement ConfirmAddItem;
    @FindBy(xpath="//button[@aria-label='Close']")
    public WebElement CloseAddItem;

    //Search
    @FindBy(xpath="//button[@title='Advance Search']")
    public WebElement AdvanceSearchBtn;
    @FindBy(xpath="//input[@placeholder='Search']")
    public WebElement SearchInp;
    @FindBy(css = "button[style=\"border-radius: 50%; right: 2vh;\"]")
    public WebElement SearchBtn;
    @FindBy(css = "button[style=\"border-radius: 50%; right: 1vh;\"]")
    public WebElement FilterBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseSearchBtn;

    //Filtering
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[1]")
    public WebElement NameFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[2]")
    public WebElement DescriptionFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[3]")
    public WebElement SapCodeFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[4]")
    public WebElement CategoryFilter;
    //Çalışmıyor
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[5]")
    public WebElement SpareCountFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[6]")
    public WebElement MeasurementUnitFilter;

    //Sorting
    @FindBy(xpath = "//*[@class='p-sortable-column']/div/span[text()='Name']")
    public WebElement NameSort;
    @FindBy(xpath = "//*[@class='p-sortable-column']/div/span[text()='Description']")
    public WebElement DescriptionSort;
    @FindBy(xpath = "//*[@class='p-sortable-column']/div/span[text()='Sap Code']")
    public WebElement SapCodeSort;
    //sayfada bulunmuyor
     @FindBy(xpath = "(//span[contains(@class, 'sortable')])[4]")
    public WebElement CategorySort;
    @FindBy(xpath = "//*[@class='p-sortable-column']/div/span[text()='Spare Count']")
    public WebElement SpareCountSort;
    //sayfada bulunmuyor
    @FindBy(xpath = "(//span[contains(@class, 'sortable')])[6]")
    public WebElement MeasurementUnitSort;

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
    @FindBy(xpath = "//span[text()='Add Spare To Warehouse']")
    public WebElement AddSpareBtn;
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
        switch (element) {
            // Add Item Form
            case "AddItemBtn":
                return AddItemBtn;
            case "FormTitle":
                return FormTitle;
            case "ImagesTitle":
                return ImagesTitle;
            case "DocumentsTitle":
                return DocumentsTitle;
            case "SpareNameInp":
                return SpareNameInp;
            case "SpareNameErrorMsg":
                return SpareNameErrorMsg;
            case "TagInp":
                return TagInp;
            case "TagErrorMsg":
                return TagErrorMsg;
            case "TagNumberInp":
                return TagNumberInp;
            case "TagNumberErrorMsg":
                return TagNumberErrorMsg;
            case "SelectCatDropdown":
                return SelectCatDropdown;
            case "SelectTypeDropdown":
                return SelectTypeDropdown;
            case "descriptionInp":
                return descriptionInp;
            case "SuppliersInp":
                return SuppliersInp;
            case "SpareAmountInp":
                return SpareAmountInp;
            case "SparePartNoInp":
                return SparePartNoInp;
            case "SpareSetNoInp":
                return SpareSetNoInp;
            case "LocationTypeInp":
                return LocationTypeInp;
            case "ChooseImgBtn":
                return ChooseImgBtn;
            case "ChooseDocBtn":
                return ChooseDocBtn;
            case "CancelAddItem":
                return CancelAddItem;
            case "ConfirmAddItem":
                return ConfirmAddItem;
            case "CloseAddItem":
                return CloseAddItem;

            // Search
            case "AdvanceSearchBtn":
                return AdvanceSearchBtn;
            case "SearchInp":
                return SearchInp;
            case "SearchBtn":
                return SearchBtn;
            case "FilterBtn":
                return FilterBtn;
            case "CloseSearchBtn":
                return CloseSearchBtn;

            // Filtering
            case "NameFilter":
                return NameFilter;
            case "DescriptionFilter":
                return DescriptionFilter;
            case "SapCodeFilter":
                return SapCodeFilter;
            case "CategoryFilter":
                return CategoryFilter;
            case "SpareCountFilter":
                return SpareCountFilter;
            case "MeasurementUnitFilter":
                return MeasurementUnitFilter;

            // Sorting
            case "NameSort":
                return NameSort;
            case "DescriptionSort":
                return DescriptionSort;
            case "SapCodeSort":
                return SapCodeSort;
            case "CategorySort":
                return CategorySort;
            case "SpareCountSort":
                return SpareCountSort;
            case "MeasurementUnitSort":
                return MeasurementUnitSort;

            case "MoreColumnsDot":
                return MoreColumnsDot;
            case "SelectColDropdown":
                return SelectColDropdown;
            case "TagColumn":
                return TagColumn;
            case "CloseMoreCol":
                return CloseMoreCol;

            // Edit-Delete Button
            case "editDeleteBtn":
                return editDeleteBtn;
            case "EditBtn":
                return EditBtn;
            case "DeleteBtn":
                return DeleteBtn;
            case "AddSpareBtn":
                return AddSpareBtn;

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
