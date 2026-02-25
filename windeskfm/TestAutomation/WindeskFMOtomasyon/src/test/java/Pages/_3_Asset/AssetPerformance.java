package Pages._3_Asset;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.PageFactory;

public class AssetPerformance extends Parent {
    public AssetPerformance() {
        PageFactory.initElements(GWD.getDriver(), this);
    }
    public WebElement getWebElement(String element) {
        switch (element) {

        }
        return null;
    }
}
