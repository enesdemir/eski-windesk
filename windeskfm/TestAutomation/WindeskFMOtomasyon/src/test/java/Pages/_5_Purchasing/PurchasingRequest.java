package Pages._5_Purchasing;
import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;
public class PurchasingRequest extends Parent{
    public PurchasingRequest(){PageFactory.initElements(GWD.getDriver(), this);}

    @FindBy(xpath = "//button[@title='New Request']")
    public WebElement NewRequestBtn;
    @FindBy(xpath = "//input[@name='topic']")
    public WebElement topicInp;

    @FindBy(xpath = "//span[text()='Select Type']")
    public WebElement OrderTypeDropdown;

    @FindBy(xpath = "//button[contains(@class, 'datepicker')]")
    public WebElement DatePicker;
    @FindBy(xpath = "//input[@name='description']")
    public WebElement DescriptionInp;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement CloseBtn;
    @FindBy(xpath = "//button[@aria-label='Cancel']")
    public WebElement CancelBtn;
    @FindBy(xpath = "//button[@aria-label='Add']")
    public WebElement AddBtn;
    public WebElement getWebElement(String element) {
        switch (element) {
            case "NewRequestBtn":
                return NewRequestBtn;
            case "topicInp":
                return topicInp;
            case "SelectTypeDropdown":
                return OrderTypeDropdown;
            case "DatePicker":
                return DatePicker;
            case "DescriptionInp":
                return DescriptionInp;
            case "CloseBtn":
                return CloseBtn;
            case "CancelBtn":
                return CancelBtn;
            case "AddBtn":
                return AddBtn;

        }
        return null;
    }
}
