package Pages;

import Utilities.ElementHelper;
import io.appium.java_client.AppiumDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.WebDriverWait;
import java.util.concurrent.TimeUnit;

public class loginPage {
    NavBarPage navBarPage = new NavBarPage();
    AppiumDriver driver;
    WebDriverWait wait;
    ElementHelper elementHelper;

    By username = By.xpath("/hierarchy/android.widget.FrameLayout/android.widget.LinearLayout/" +
            "android.widget.FrameLayout/android.widget.FrameLayout/android.view.View/android.view.View/android.view.View/" +
            "android.view.View/android.widget.EditText[1]\n");

    By password = By.xpath("/hierarchy/android.widget.FrameLayout/android.widget.LinearLayout/" +
            "android.widget.FrameLayout/android.widget.FrameLayout/android.view.View/android.view.View/android.view.View/" +
            "android.view.View/android.widget.EditText[2]\n");

    By loginButton = By.xpath("//android.widget.Button[@content-desc=\"Giriş Yap\"]\n");

    public loginPage(AppiumDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, 10);
        this.elementHelper = new ElementHelper(driver);
    }


    public void enterUsername() {
        WebElement sendName = driver.findElement(username);
        sendName.click();
        sendName.sendKeys("sgnm1001");
    }

    public void enterPassword() {
        WebElement sendPass = driver.findElement(password);
        sendPass.click();
        sendPass.sendKeys("..WinSgnm99!!");
    }


    public void clickLoginButton() {
        WebElement clickBtn = driver.findElement(loginButton);
        clickBtn.click();
        driver.manage().timeouts().implicitlyWait(5, TimeUnit.SECONDS);
    }

    public boolean checkLogin() {
        boolean check = driver.findElement(navBarPage.homePageButton).isDisplayed();
        if (check == true) {
            return true;
        } else {
            return false;
        }
    }
}
