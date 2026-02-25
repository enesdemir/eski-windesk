package Pages;

import Utilities.ElementHelper;
import io.appium.java_client.AppiumDriver;
import org.openqa.selenium.By;
import org.openqa.selenium.support.ui.WebDriverWait;

public class workOrderSearchPage {
    AppiumDriver driver;
    WebDriverWait wait;
    ElementHelper elementHelper;
    By workOrderSearch = By.xpath("//android.view.View[@content-desc=\"Ankara Etlik Şehir Hastanesi\n" +
            "Yardım Masası Uygulaması\n" +
            "Vaka-(SLA) Listesi\n" +
            "Vaka-(SLA) Arama\n" +
            "İş Emri Listesi\n" +
            "İş Emri Arama\n" +
            "Yeni İş Emri\"]/android.widget.Button[4]");
}
