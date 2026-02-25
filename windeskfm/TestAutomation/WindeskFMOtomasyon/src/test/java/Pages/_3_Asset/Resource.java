package Pages._3_Asset;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class Resource extends Parent {
    //https://tesisyonetimi.ifm.gov.tr/Resource/?type=11335
    public Resource(){
        PageFactory.initElements(GWD.getDriver(),this);
    }

    @FindBy(xpath = "//div[text()=\"Resource\"]")
    public WebElement resourcePage;

    @FindBy(xpath = "(//div[@class=\"col-12 sm:col-6 lg:col-12 xl:col-2 p-2\"])[1]")
    public WebElement resource;

    @FindBy(xpath = "//button[@title=\"Advance Search\"]")
    public WebElement globalSearchButton;

    @FindBy(xpath = "//input[@placeholder=\"Search\"]")
    public WebElement searchInput;

    @FindBy(xpath = "//button[@title=\"Search\"]")
    public WebElement searchButton;

    @FindBy(xpath = "//div[contains(text(), \"Test\")]\n")
    public WebElement successfulSearch;

    @FindBy(xpath = "//button[@title=\"Reset Filter\"]")
    public WebElement textClear;

    @FindBy(xpath = "//button[@aria-label=\"Close\"]")
    public WebElement closeButton;

    @FindBy(xpath = "//button[@class=\"p-button p-button-icon-only\"]")
    public WebElement listViewButton;

    @FindBy(xpath = "//button[@data-pc-section=\"gridbutton\"]")
    public WebElement gridViewButton;

    @FindBy(xpath = "//button[@data-pc-section=\"listbutton\"]")
    public WebElement listView;

    @FindBy(xpath = "//button[@data-pc-section=\"gridbutton\"]")
    public WebElement gridView;

    @FindBy(xpath = "//p[text()=\"Resource List\"]")
    public WebElement resourceListButton;

    @FindBy(xpath = "//button[text()=\"Sample Maintenance Plan\"]")
    public WebElement sampleMaintenancePlanButton;

    @FindBy(xpath = "//button[text()=\"Documents\"]")
    public WebElement documentsButton;

    @FindBy(xpath = "//h5[text()=\"Id: \"]\n")
    public WebElement id;

    @FindBy(xpath = "//h5[text()=\"Category\"]\n")
    public WebElement category;

    @FindBy(xpath = "//h3[text()=\"Description\"]\n")
    public WebElement description;



    public WebElement getWebElement(String element){
        switch (element){
            case "resourcePage":
                return resourcePage;

            case "resource":
                return resource;

            case "globalSearchButton":
                return globalSearchButton;

            case "searchInput":
                return searchInput;

            case "searchButton":
                return searchButton;

            case "successfulSearch":
                return successfulSearch;

            case "textClear":
                return textClear;

            case "closeButton":
                return closeButton;

            case "listViewButton":
                return listViewButton;

            case "gridViewButton":
                return gridViewButton;

            case "listView":
                return listView;

            case "gridView":
                return gridView;

            case "resourceListButton":
                return resourceListButton;

            case "sampleMaintenancePlanButton":
                return sampleMaintenancePlanButton;

            case "documentsButton":
                return documentsButton;

            case "id":
                return id;

            case "category":
                return category;

            case "description":
                return description;




        }
        return null;
    }



}
