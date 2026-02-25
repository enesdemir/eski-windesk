package Pages._4_Material_Warehouse;
import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.PageFactory;

public class MaterialSupplier extends Parent {
    public MaterialSupplier() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    public WebElement getWebElement(String element) {
        switch (element) {

        }
        return null;
    }
}
