package Pages._8_Service;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class SLA  extends Parent {
    public SLA() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//*[@class='p-toolbar-group-start p-toolbar-group-left']/button")
    public WebElement addSlaBtn;

    @FindBy(id = "ClientComponentFormNameInputText")
    public WebElement SlaFormName;

    @FindBy(xpath = "//*[@class='p-dropdown-label p-inputtext p-placeholder'][text()='Select Workflow']")
    public WebElement SlaFormWorkflowDropDown;

    @FindBy(xpath = "//*[@id='ClientComponentFormInstallationDateBox']/label[text()='Is Active']")
    public WebElement SlaFormIsActiveCheckBox;

    @FindBy(xpath = "//*[@id='ClientComponentFormInstallationDateBox']/label[text()='Can Extend Time']")
    public WebElement SlaFormCanExtendTimeCheckBox;

    @FindBy(xpath = "//*[@class='p-button p-component p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2 p-button-icon-only']/span[1]")
    public WebElement SlaFormSubmitBtn;

    @FindBy(xpath = "//*[@class='p-dialog-header-icon p-dialog-header-close p-link']")
    public WebElement SlaFormCloseBtn;

    @FindBy(xpath = "//*[@class='p-button-icon p-c pi pi-search']")
    public WebElement SlaAdvenceSearchBtn;

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Name']")
    public WebElement SlaName;

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Work Space']")
    public WebElement SlaWorkSpace;

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Work Flow']")
    public WebElement SlaWorkFlow;

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Active']")
    public WebElement SlaActive;

    @FindBy(xpath = "//*[@class='p-column-title'][text()='Extend Time']")
    public WebElement SlaExtendTime;

    @FindBy(xpath = "//*[@class='p-dropdown-item p-highlight'][text()='10']")
    public WebElement SlaPage10;

    @FindBy(xpath = "//*[@class='p-dropdown-item p-highlight'][text()='25']")
    public WebElement SlaPage25;

    @FindBy(xpath = "//*[@class='p-dropdown-item p-highlight'][text()='50']")
    public WebElement SlaPage50;

    public WebElement getWebElement(String element) {
        switch (element) {
            case "addSLABtn":
                return this.addSlaBtn;
            case "SlaFormName":
                return this.SlaFormName;
            case "SlaFormWorkflow":
                return this.SlaFormWorkflowDropDown;
            case "SlaFormIsActiveCheckBox":
                return this.SlaFormIsActiveCheckBox;
            case "SlaFormCanExtendTimeCheckBox":
                return this.SlaFormCanExtendTimeCheckBox;
            case "SlaFormSubmitBtn":
                return this.SlaFormSubmitBtn;
            case "SlaFormCloseBtn":
                return this.SlaFormCloseBtn;
            case "SlaName":
                return this.SlaName;
            case "SlaWorkPlace":
                return this.SlaWorkSpace;
            case "SlaWorkFlow":
                return this.SlaWorkFlow;
            case "SlaActive":
                return this.SlaActive;
            case "SlaExtendTime":
                return this.SlaExtendTime;
            case "SlaAdvenceSearchBtn":
                return this.SlaAdvenceSearchBtn;
            case "SlaPage10":
                return this.SlaPage10;
            case "SlaPage25":
                return this.SlaPage25;
            case "SlaPage50":
                return this.SlaPage50;

        }
        return null;
    }

}
