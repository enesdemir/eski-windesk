package Pages._10_SystemManagement;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.PageFactory;

public class WorkSpaceList extends Parent {
    public WorkSpaceList() {
        PageFactory.initElements(GWD.getDriver(), this);
    }
    public WebElement getWebElement(String element) {
        switch (element) {

        }
        return null;
    }
}
