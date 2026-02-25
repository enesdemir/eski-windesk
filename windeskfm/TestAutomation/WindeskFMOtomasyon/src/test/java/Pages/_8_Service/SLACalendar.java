package Pages._8_Service;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class SLACalendar extends Parent {
    public SLACalendar() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//*[@class='p-button p-component p-button-rounded mr-2 p-button-primary p-button-icon-only']/span[1]")
    public WebElement addSlaCalendarBtn;

    @FindBy(id = "SlaCalendarFormNameInputText")
    public WebElement SlaCalendarFormName;

    @FindBy(id = "SlaCalendarFormDescriptionInputText")
    public WebElement SlaCalendarFormDescription;

    @FindBy(xpath = "//*[@class='p-dialog-header-icons']/button/span[1]")
    public WebElement SlaCalendarFormSubmitBtn;

    @FindBy(xpath = "//*[@class='p-dialog-header-icon p-dialog-header-close p-link']")
    public WebElement SlaCalendarFormCloseBtn;

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Name']")
    public WebElement SlaCalendarName;

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Description']")
    public WebElement SlaCalendarDescription;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='10']")
    public WebElement SlaCalendarPage10;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='25']")
    public WebElement SlaCalendarPage25;

    @FindBy(xpath = "//*[@class='p-dropdown-item'][text()='50']")
    public WebElement SlaCalendarPage50;

    public WebElement getWebElement(String element) {
        switch (element) {

            case "addSlaCalendarBtn":
                return this.addSlaCalendarBtn;
            case "SlaCalendarFormName":
                return this.SlaCalendarFormName;
            case "SlaCalendarFormDescription":
                return this.SlaCalendarFormDescription;
            case "SlaCalendarFormSubmitBtn":
                return this.SlaCalendarFormSubmitBtn;
            case "SlaCalendarFormCloseBtn":
                return this.SlaCalendarFormCloseBtn;
            case "SlaCalendarName":
                return this.SlaCalendarName;
            case "SlaCalendarDescription":
                return this.SlaCalendarDescription;
            case "SlaCalendarPage10":
                return this.SlaCalendarPage10;
            case "SlaCalendarPage25":
                return this.SlaCalendarPage25;
            case "SlaCalendarPage50":
                return this.SlaCalendarPage50;

        }
        return null;
    }

}
