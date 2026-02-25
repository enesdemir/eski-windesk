package Pages._6_Maintenance;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.PageFactory;

public class MaintenanceDefinitions extends Parent {
    public MaintenanceDefinitions() {
        PageFactory.initElements(GWD.getDriver(), this);
    }
    public WebElement getWebElement(String element) {
        switch (element) {

        }
        return null;
    }
}
