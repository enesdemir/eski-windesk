package Pages._9_Space;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;
public class SpaceClassifications extends Parent {
    public SpaceClassifications(){PageFactory.initElements(GWD.getDriver(), this);}
    //Zone Page
    @FindBy(xpath = "(//div[@class='p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer'])[1]")
    public WebElement ZonePageBtn;
    @FindBy(xpath = "(//input[@placeholder='Search'])[1]")
    public WebElement FirstSearchBtn;
    @FindBy(xpath = "(//button[@aria-label='Collapse'])[2]")
    public WebElement CollapseBtn;
    @FindBy(xpath = "//button[@title='Import']")
    public WebElement Zone_ImportBtn;
    @FindBy(xpath = "//button[@title='Export']")
    public WebElement ExportBtn;
    @FindBy(id = "SetSelectedBuildingDropdown")
    public WebElement SelectBuildingDropdown;
    @FindBy(xpath = "//div[@class='p-treenode-content p-treenode-selectable']")
    public WebElement CollapseOptionSPK;
    @FindBy(xpath = "(//input[@placeholder='Search'])[2]")
    public WebElement SecondSearchBtn;
    //Space Classifications Page
    @FindBy(xpath = "(//div[@class='p-3 border-round shadow-2 flex justify-content-center align-items-center surface-card cursor-pointer'])[2]")
    public WebElement SpaceClassificationsBtn;
    @FindBy(xpath = "//button[@title='Import Options']")
    public WebElement ImportBtn;
    @FindBy(xpath = "//span[text()='Upload File With Code']")
    public WebElement ImportWithCodeBtn;
    @FindBy(xpath = "//span[text()='Upload File Without Code']")
    public WebElement ImportWithoutCodeBtn;
    @FindBy(xpath = "//span[text()='Check File']")
    public WebElement ImportCheckFileBtn;
    @FindBy(xpath = "//input[@placeholder='Search']")
    public WebElement SearchBtn;

    public WebElement getWebElement(String element) {
        switch (element) {
            // Zone Page elements
            case "ZonePageBtn":
                return ZonePageBtn;
            case "FirstSearchBtn":
                return FirstSearchBtn;
            case "CollapseBtn":
                return CollapseBtn;
            case "CollapseOptionSPK":
                return CollapseOptionSPK;
            case "SecondSearchBtn":
                return SecondSearchBtn;

            // Space Classifications Page elements
            case "SpaceClassificationsBtn":
                return SpaceClassificationsBtn;
            case "ImportBtn":
                return ImportBtn;
            case "SearchBtn":
                return SearchBtn;
            case "ImportWithCodeBtn":
                return ImportWithCodeBtn;
            case "ImportWithoutCodeBtn":
                return ImportWithoutCodeBtn;
            case "ImportCheckFileBtn":
                return ImportCheckFileBtn;
            case "Zone_ImportBtn":
                return Zone_ImportBtn;
            case "ExportBtn":
                return ExportBtn;
            case "SelectBuildingDropdown":
                return SelectBuildingDropdown;

        }
        return null;
    }
}
