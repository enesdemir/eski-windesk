package Pages;

import Utilities.ElementHelper;
import io.appium.java_client.AppiumDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.WebDriverWait;

public class NavBarPage {

    AppiumDriver driver;
    WebDriverWait wait;
    ElementHelper elementHelper;

    By homePageButton = By.xpath("//android.view.View[@content-desc=\"AnaSayfa\"]");
    By openRequests  = By.xpath("/hierarchy/android.widget.FrameLayout/android.widget.LinearLayout/" +
            "android.widget.FrameLayout/android.widget.FrameLayout/android.view.View/android.view.View/android.view.View/" +
            "android.view.View/android.view.View[3]/android.view.View/android.view.View");
    By confirmationCompletion = By.xpath("/hierarchy/android.widget.FrameLayout/android.widget.LinearLayout/" +
            "android.widget.FrameLayout/android.widget.FrameLayout/android.view.View/android.view.View/android.view.View/" +
            "android.view.View/android.view.View[4]/android.view.View/android.view.View");
    By newNotification = By.xpath("/hierarchy/android.widget.FrameLayout/android.widget.LinearLayout/" +
            "android.widget.FrameLayout/android.widget.FrameLayout/android.view.View/android.view.View/android.view.View/" +
            "android.view.View/android.view.View[5]/android.view.View/android.view.View");


}
