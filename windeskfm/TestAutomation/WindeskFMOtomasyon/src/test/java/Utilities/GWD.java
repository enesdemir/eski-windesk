package Utilities;

import org.checkerframework.checker.units.qual.C;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeDriverService;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.devtools.v85.layertree.model.StickyPositionConstraint;
import org.openqa.selenium.edge.EdgeDriver;
import org.openqa.selenium.firefox.FirefoxDriver;
import org.openqa.selenium.safari.SafariDriver;
import org.openqa.selenium.support.ui.ExpectedCondition;
import org.openqa.selenium.support.ui.WebDriverWait;

import java.time.Duration;
import java.util.List;
import java.util.Locale;
import java.util.logging.Level;
import java.util.logging.Logger;

public class GWD {


    private static ThreadLocal<WebDriver> threadDriver = new ThreadLocal<>();

    private static ThreadLocal<String> threadBrowserName = new ThreadLocal<>();

    public static WebDriver getDriver() {
        Locale.setDefault(new Locale("EN"));
        System.setProperty("user.language", "EN");

        Logger logger = Logger.getLogger("");
        logger.setLevel(Level.SEVERE);
        System.setProperty(ChromeDriverService.CHROME_DRIVER_SILENT_OUTPUT_PROPERTY, "true");

        if (threadBrowserName.get() == null)
            threadBrowserName.set("chrome");

        if (threadDriver.get() == null) {
            switch (threadBrowserName.get()) {
                case "firefox":
                    threadDriver.set(new FirefoxDriver());
                    break;

                case "safari":
                    threadDriver.set(new SafariDriver());
                    break;

                case "edge":
                    threadDriver.set(new EdgeDriver());
                    break;

                default:
                    ChromeOptions options = new ChromeOptions();
                    options.addArguments("--remote-allow-origins=*","--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--window-size=1400,2400"); //"--headless",
                    threadDriver.set(new ChromeDriver(options));
                    break;
            }
        }
        threadDriver.get().manage().window().maximize();
        return threadDriver.get();
    }

    public static void quitDriver() {
        try {
            Thread.sleep(5000);
        } catch (InterruptedException e) {
            throw new RuntimeException(e);
        }

        if (threadDriver.get() != null) {
            threadDriver.get().quit();
            WebDriver driver = threadDriver.get();
            driver = null;
            threadDriver.set(driver);
        }
    }

    public static void threadBrowserSet(String browser) {
        threadBrowserName.set(browser);
    }

    public static String threadBrowserGet() {
        return threadBrowserName.get();
    }

    public static String randomSelectedSummary() {
        String[] summary = {
                "Elektrikler kesildi",
                "Tavandan su damlıyor",
                "Oda çok sıcak",
                "Klima çalışmıyor",
                "Priz yerinden çıktı",
                "Boya yapılmasını istiyorum"
        };
        int i = (int) (Math.random() * summary.length);
        return summary[i];
    }

    public static String selectedDescription(String text) {
        String[] description = {
                "Elektrikler kesildi, bilgisayarım çalışmıyor",
                "Tavandan su damlıyor, acilen bir personel gönderin",
                "Oda çok sıcak, kontrol edilmesini istiyorum, çok acil!!",
                "Klima çalışmıyor, acil bakılmasını istiyorum",
                "Priz yerinden çıktı, yenisi ile değiştirilmesini istiyorum",
                "Boya yapılmasını istiyorum, duvar kirli gözüküyor yeniden boyanmasını istiyorum"
        };


        if (text.toLowerCase().contains("elektrik")) {
            return description[0];
        } else if (text.toLowerCase().contains(" su ")) {
            return description[1];
        } else if (text.toLowerCase().contains("sıcak")) {
            return description[2];
        } else if (text.toLowerCase().contains("klima")) {
            return description[3];
        } else if (text.toLowerCase().contains("priz")) {
            return description[4];
        } else {
            return description[5];
        }
    }

    public static String randomSelectedAsset() {
        String[] assetBrand = {
                "Cat",
                "Siemens",
                "Philips",
                "Systemair"
        };
        int i = (int) (Math.random() * assetBrand.length);
        return assetBrand[i];
    }

    public static void alertDismiss() {
        WebDriver driver = new ChromeDriver();
        driver.switchTo().alert().dismiss();
    }
}
