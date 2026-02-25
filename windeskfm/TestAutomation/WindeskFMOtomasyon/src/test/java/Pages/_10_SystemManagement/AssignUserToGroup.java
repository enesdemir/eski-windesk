package Pages._10_SystemManagement;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class AssignUserToGroup extends Parent {
    public AssignUserToGroup() {
        PageFactory.initElements(GWD.getDriver(), this);
    }


    @FindBy(xpath = "//span[text()=\"Assign User to Group\"]")
    public WebElement assignUserToGroupPage;

    @FindBy(xpath = "//div[@aria-label=\"Select Group\"]")
    public WebElement selectGroupDropdown;

    @FindBy(xpath = "(//li[@class=\"p-dropdown-item\"])[1]")
    public WebElement selectGroupOption;

    @FindBy(xpath = "(//h5[@class=\"mb-2\"])[1]")
    public WebElement userOption;

    @FindBy(xpath = "(//h5[@class=\"mb-2\"])[100]")
    public WebElement userOption2;

    @FindBy(xpath = "(//button[@class=\"p-button p-component p-button-icon-only\"])[1]")
    public WebElement assignUserButton;

    @FindBy(xpath = "(//button[@class=\"p-button p-component p-button-icon-only\"])[2]")
    public WebElement assignAllUserButton;

    @FindBy(xpath = "(//button[@class=\"p-button p-component p-button-icon-only\"])[3]")
    public WebElement unassignUserButton;

    @FindBy(xpath = "(//button[@class=\"p-button p-component p-button-icon-only\"])[4]")
    public WebElement unassignAllUserButton;







    public WebElement getWebElement(String element) {
        switch (element) {

            case "selectGroupDropdown":
                return selectGroupDropdown;
            case "selectGroupOption":
                return selectGroupOption;
            case "userOption":
                return userOption;
            case "userOption2":
                return userOption2;
            case "assignUserButton":
                return assignUserButton;
            case "assignAllUserButton":
                return assignAllUserButton;
            case "unassignUserButton":
                return unassignUserButton;
            case "unassignAllUserButton":
                return unassignAllUserButton;

        }
        return null;
    }
}
