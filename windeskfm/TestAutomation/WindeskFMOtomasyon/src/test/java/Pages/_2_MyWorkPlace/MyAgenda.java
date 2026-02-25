package Pages._2_MyWorkPlace;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.PageFactory;

public class MyAgenda extends Parent {
    public MyAgenda() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    public WebElement getWebElement(String element) {
        switch (element) {

        }
        return null;
    }
}