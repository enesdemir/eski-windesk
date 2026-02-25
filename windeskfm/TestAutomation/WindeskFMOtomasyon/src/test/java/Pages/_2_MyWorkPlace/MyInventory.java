package Pages._2_MyWorkPlace;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class MyInventory extends Parent {
    public MyInventory() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Spare Parts']")
    public WebElement MyInventorySpareParts;

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Type']")
    public WebElement MyInventoryType;

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Amount']")
    public WebElement MyInventoryAmount;

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Unit']")
    public WebElement MyInventoryUnit;

    @FindBy(xpath = "//button[@aria-label='First Page']")
    public WebElement MyInventoryFirstPageBtn;

    @FindBy(xpath = "//button[@aria-label='Previous Page']")
    public WebElement MyInventoryPreviousPageBtn;

    @FindBy(xpath = "//button[@aria-label='Next Page']")
    public WebElement MyInventoryNextPageBtn;

    @FindBy(xpath = "//button[@aria-label='Last Page']")
    public WebElement MyInventoryLastPageBtn;

    @FindBy(xpath = "//div[@aria-label='Choose']")
    public WebElement MyInventoryPageDropdown;

    @FindBy(xpath = "//li[@aria-label='10']")
    public WebElement MyInventoryPage10;

    @FindBy(xpath = "//li[@aria-label='25']")
    public WebElement MyInventoryPage25;

    @FindBy(xpath = "//li[@aria-label='50']")
    public WebElement MyInventoryPage50;

    public WebElement getWebElement(String elementName) {
        switch (elementName) {
            case "MyInventorySpareParts":
                return this.MyInventorySpareParts;
            case "MyInventoryType":
                return this.MyInventoryType;
            case "MyInventoryAmount":
                return this.MyInventoryAmount;
            case "MyInventoryUnit":
                return this.MyInventoryUnit;
            case "MyInventoryFirstPageBtn":
                return this.MyInventoryFirstPageBtn;
            case "MyInventoryPreviousPageBtn":
                return this.MyInventoryPreviousPageBtn;
            case "MyInventoryNextPageBtn":
                return this.MyInventoryNextPageBtn;
            case "MyInventoryLastPageBtn":
                return this.MyInventoryLastPageBtn;
            case "MyInventoryPageDropdown":
                return this.MyInventoryPageDropdown;
            case "MyInventoryPage10":
                return this.MyInventoryPage10;
            case "MyInventoryPage25":
                return this.MyInventoryPage25;
            case "MyInventoryPage50":
                return this.MyInventoryPage50;
        }
        return null;
    }
}


















