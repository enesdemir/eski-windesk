package Pages._5_Purchasing;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.PageFactory;

public class Acceptance extends Parent {
    public Acceptance() {
        PageFactory.initElements(GWD.getDriver(), this);
    }
    public WebElement getWebElement(String element) {
        switch (element) {

        }
        return null;
    }
}
