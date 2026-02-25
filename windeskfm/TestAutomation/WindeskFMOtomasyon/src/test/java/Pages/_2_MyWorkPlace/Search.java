package Pages._2_MyWorkPlace;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class Search extends Parent{
    public Search (){PageFactory.initElements(GWD.getDriver(), this);}

    @FindBy(xpath = "//span[text()=\"Assigned Work Orders\"]")
    public WebElement assignedWorkOrdersTab;

    @FindBy(xpath = "//span[text()=\"Open Work Orders\"]")
    public WebElement openWorkOrdersTab;

    @FindBy(xpath = "//span[text()=\"Approve Works\"]")
    public WebElement approveWorksTab;

    @FindBy(xpath = "//span[text()=\"Finished Works\"]")
    public WebElement finishedWorksTab;

    @FindBy(xpath = "//span[text()=\"All Work Orders\"]")
    public WebElement allWorkOrdersTab;

    @FindBy(xpath = "//button[@title=\"Advance Search\"]")
    public WebElement globalSearchButton;

    @FindBy(xpath = "//input[@placeholder=\"Search\"]")
    public WebElement searchInput;

    @FindBy(xpath = "//button[@title=\"Search\"]")
    public WebElement searchButton;

    @FindBy(xpath = "//button[@title=\"Reset Filter\"]")
    public WebElement textClear;

    @FindBy(xpath = "//button[@aria-label=\"Close\"]")
    public WebElement closeSearchButton;

    @FindBy(xpath = "(//i[@class=\"pi pi-ellipsis-h cursor-pointer three-dots text-0\"])[1]")
    public WebElement threeDots;

    @FindBy(xpath = "//span[text()=\"Show Details\"]")
    public WebElement showDetailsButton;

    @FindBy(xpath = "//p[text()=\"Summary\"]")
    public WebElement summaryTab;

    @FindBy(xpath = "//p[text()=\"Detail\"]")
    public WebElement detailTab;

    @FindBy(xpath = "//p[text()=\"History\"]")
    public WebElement historyTab;

    @FindBy(xpath = "//span[text()=\"Notes\"]")
    public WebElement notesButton;

    @FindBy(xpath = "//span[text()=\"Documents\"]")
    public WebElement documentsButton;

    @FindBy(xpath = "//button[@aria-label=\"Close\"]\n")
    public WebElement closeButton;

    public WebElement getWebElement(String element) {
        switch (element) {
            case "assignedWorkOrdersTab":
                return assignedWorkOrdersTab;
            case "openWorkOrdersTab":
                return openWorkOrdersTab;
            case "approveWorksTab":
                return approveWorksTab;
            case "finishedWorksTab":
                return finishedWorksTab;
            case "allWorkOrdersTab":
                return allWorkOrdersTab;
            case "globalSearchButton":
                return globalSearchButton;
            case "searchInput":
                return searchInput;
            case "searchButton":
                return searchButton;
            case "textClear":
                return textClear;
            case "closeSearchButton":
                return closeSearchButton;
            case "threeDots":
                return threeDots;
            case "showDetailsButton":
                return showDetailsButton;
            case "summaryTab":
                return summaryTab;
            case "detailTab":
                return detailTab;
            case "historyTab":
                return historyTab;
            case "notesButton":
                return notesButton;
            case "documentsButton":
                return documentsButton;
            case "closeButton":
                return closeButton;
        }
        return null;
    }

}