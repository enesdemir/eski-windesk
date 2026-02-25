package Pages._8_Service;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.PageFactory;

public class ServiceDefinitions extends Parent {
    public ServiceDefinitions() {
        PageFactory.initElements(GWD.getDriver(), this);
    }
    public WebElement getWebElement(String element) {
        switch (element) {

        }
        return null;
    }
}
