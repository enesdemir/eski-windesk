package Pages;

import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.PageFactory;

public class _08_TechniqueWorkSpace extends Parent{
    public _08_TechniqueWorkSpace() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    public WebElement getWebElement(String element) {

        return null;
    }
}
