package Pages._10_SystemManagement;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class SystemSettings extends Parent{
    public SystemSettings (){PageFactory.initElements(GWD.getDriver(), this);}

    @FindBy(xpath = "//span[text()='Language File']")
    public WebElement LanguageFilePage;


    //MainPageColumn
    @FindBy(xpath = "Translations")
    public WebElement Translations;
    @FindBy(xpath = "//span[text()='Key']")
    public WebElement Key;
    @FindBy(xpath = "//span[text()='Tr']")
    public WebElement Tr;
    @FindBy(xpath = "//span[text()='En']")
    public WebElement En;
    @FindBy(xpath = "//span[text()='Ar']")
    public WebElement Ar;

    //PageIndex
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
    @FindBy(xpath="//li[@aria-label='50']")
    public WebElement Page50;
    @FindBy(xpath="//li[@aria-label='100']")
    public WebElement Page100;
    @FindBy(xpath="//li[@aria-label='250']")
    public WebElement Page250;
    @FindBy(xpath="//li[@aria-label='500']")
    public WebElement Page500;
    @FindBy(xpath="//li[@aria-label='1000']")
    public WebElement Page1000;
    public WebElement getWebElement(String element) {
        switch (element) {
            case "LanguageFilePage":
                return LanguageFilePage;
            case "Translations":
                return Translations;
            case "Key":
                return Key;
            case "Tr":
                return Tr;
            case "En":
                return En;
            case "Ar":
                return Ar;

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
            case "Page50":
                return Page50;
            case "Page100":
                return Page100;
            case "Page250":
                return Page250;
            case "Page500":
                return Page500;
            case "Page1000":
                return Page1000;

        }
        return null;
    }

}
