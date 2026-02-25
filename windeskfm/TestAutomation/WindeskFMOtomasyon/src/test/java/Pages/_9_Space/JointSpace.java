package Pages._9_Space;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class JointSpace extends Parent {
    public JointSpace() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//*[@id=\"ExportJointSpacesBox\"]/div[1]/div[3]/button/span[1]")
    public WebElement JointSpaceExportBtn;

    @FindBy(xpath = "//*[@id=\"SelectBuildingKeyTree\"]/div[1]/div/input")
    public WebElement JointSpaceSearchBox;

    @FindBy(xpath = "//*[@id=\"SelectBuildingKeyTree\"]/ul/li/div/button")
    public WebElement ifmExpandBtn;

    @FindBy(xpath = "(//*[@id=\"SelectBuildingKeyTree\"]/ul/li/ul/li/div/span)[4]")
    public WebElement spk;

    @FindBy(xpath = "//*[@id=\"CheckBoxTreeBox\"]/div/div[1]/span/input")
    public WebElement spkSelectedSpacesSearchBox;

    @FindBy(xpath = "//*[@id=\"CheckBoxTreeBox\"]/div/ul/li[2]/div/button")
    public WebElement spkExpandBtn;

    @FindBy(xpath = "//*[@id=\"FlexAlignSpan\"][text()='Birleştirilmiş Alan']")
    public WebElement birlestirilmisAlan;

    @FindBy(xpath = "//*[@id=\"FlexAlignSpan\"][text()='S1']")
    public WebElement sFirst;

    @FindBy(xpath = "//*[@id=\"FlexAlignSpan\"][text()='S2']")
    public WebElement sSecond;

    @FindBy(xpath = "//*[@id=\"FlexAlignSpan\"][text()='S3']")
    public WebElement sThird;


    public WebElement getWebElement(String elementName) {
        switch (elementName) {

            case "JointSpaceExportBtn":
                return this.JointSpaceExportBtn;
            case "JointSpaceSearchBox":
                return this.JointSpaceSearchBox;
            case "ifmExpandBtn":
                return this.ifmExpandBtn;
            case "spk":
                return this.spk;
            case "spkSelectedSpacesSearchBox: ":
                return this.spkSelectedSpacesSearchBox;
            case "spkExpandBtn":
                return this.spkExpandBtn;
            case "birlestirilmisAlan":
                return this.birlestirilmisAlan;
            case "sFirst":
                return this.sFirst;
            case "sSecond":
                return this.sSecond;
            case "sThird":
                return this.sThird;

        }
        return null;

    }

}

