package Pages._10_SystemManagement;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;
public class User  extends Parent{
    public User (){PageFactory.initElements(GWD.getDriver(), this);}

    //User List Page
    @FindBy(xpath = "//span[text()='User List']")
    public WebElement UserListPage;
    @FindBy(xpath = "//button[@title='Add User']")
    public WebElement AddUserBtn;
        //Add User Form
        @FindBy(xpath = "//input[@name='username']")
        public WebElement UsernameInp;
        @FindBy(xpath = "//input[@name='firstName']")
        public WebElement FirstNameInp;
        @FindBy(xpath = "//input[@name='lastName']")
        public WebElement LastNameInp;
        @FindBy(xpath = "//input[@name='email']")
        public WebElement emailInp;
        @FindBy(xpath = "//input[@name='company']")
        public WebElement companyInp;
        @FindBy(xpath = "//input[@name='department']")
        public WebElement departmentInp;
        @FindBy(xpath = "//input[@name='jobTitle']")
        public WebElement jobTitleInp;
        @FindBy(xpath = "//input[@name='tag']")
        public WebElement tagInp;
        @FindBy(xpath = "//span[text()='Select a City']")
        public WebElement TimeZoneDropdown;
    @FindBy(xpath = "//li[@aria-label=\"(UTC-09:00) Alaska\"]")
    public WebElement TimeZoneOption;
        @FindBy(xpath = "//span[text()='Select a Language']")
        public WebElement LanguageDropdown;
    @FindBy(xpath = "//li[@aria-label=\"English\"]")
    public WebElement LanguageOption;
        @FindBy(xpath = "//span[text()='Dashboard']")
        public WebElement LandingPageDropdown;
        @FindBy(xpath = "//span[text()='Default (Both)']")
        public WebElement AccessTypeDropdown;
        @FindBy(xpath = "//span[text()='Day / Month / Year']")
        public WebElement DateFormatDropdown;
        @FindBy(xpath = "//textarea[@name='description']")
        public WebElement DescriptionInp;
        @FindBy(xpath = "//span[text()='Password']")
        public WebElement PasswordSection;
        @FindBy(id = "editUserPassword")
        public WebElement PasswordInp;
        @FindBy(id = "confirmPassword")
        public WebElement ConfirmPasswordInp;
        @FindBy(xpath = "//div[@class='p-checkbox-box']")
        public WebElement TemporaryCheckbox;
        @FindBy(xpath = "//button[contains(@class, 'success')]")
        public WebElement ConfirmUserBtn;
        @FindBy(xpath = "//button[@aria-label='Close']")
        public WebElement CloseUserFormBtn;
        @FindBy(xpath = "(//p[text()='This field is required'])[1]")
        public WebElement FieldRequiredMsg;

    @FindBy(xpath = "//button[@title='Import']")
    public WebElement UL_ImportBtn;
    @FindBy(xpath = "//button[@title='Export']")
    public WebElement UL_ExportBtn;
    @FindBy(xpath = "//button[@title='Advance Search']")
    public WebElement UL_AdvanceSearchBtn;
    @FindBy(xpath = "//input[@placeholder='Search']")
    public WebElement UL_SearchInp;
    @FindBy(css = "button[style=\"border-radius: 50%; right: 2vh;\"]")
    public WebElement UL_SearchBtn;
    @FindBy(css = "button[style=\"border-radius: 50%; right: 1vh;\"]")
    public WebElement UL_FilterBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement UL_CloseSearchBtn;
    //Table
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[1]")
    public WebElement UserNameFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[2]")
    public WebElement FirstNameFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[3]")
    public WebElement LastNameFilter;
    @FindBy(xpath = "(//button[contains(@class, 'filter')])[4]")
    public WebElement EmailFilter;
    @FindBy(xpath = "(//i[contains(@class, 'dots')])[1]")
    public WebElement editDeleteBtn;
    @FindBy(xpath = "//span[text()='Edit']")
    public WebElement EditBtn;
    //Page Index
    @FindBy(xpath = "//button[@aria-label='First Page']")
    public WebElement FirstPageBtn;
    @FindBy(xpath = "//button[@aria-label='Previous Page']")
    public WebElement PreviousPageBtn;
    @FindBy(xpath = "//button[@aria-label='Next Page']")
    public WebElement NextPageBtn;
    @FindBy(xpath = "//button[@aria-label='Last Page']")
    public WebElement LastPageBtn;
    @FindBy(xpath="//div[@aria-label='Choose']")
    public WebElement PageDropdown;
    @FindBy(xpath="//li[@aria-label='10']")
    public WebElement Page10;
    @FindBy(xpath="//li[@aria-label='25']")
    public WebElement Page25;
    @FindBy(xpath="//li[@aria-label='50']")
    public WebElement Page50;

    //Group List Page
    @FindBy(xpath = "//span[text()='Group List']")
    public WebElement GroupListPage;
    @FindBy(xpath = "//button[@title='Add Group']")
    public WebElement AddGroupBtn;
    //Form
        @FindBy(xpath = "//input[@name='name']")
        public WebElement GroupNameBtn;
        @FindBy(xpath = "//button[@aria-label='Cancel']")
        public WebElement CancelBtn;
        @FindBy(xpath = "//button[@aria-label='Add']")
        public WebElement AddBtn;
        @FindBy(xpath = "//button[@aria-label='Close']")
        public WebElement CloseBtn;
    @FindBy(xpath = "//button[@title='Import']")
    public WebElement GL_ImportBtn;
    @FindBy(xpath = "//button[@title='Export']")
    public WebElement GL_ExportBtn;
    @FindBy(xpath = "//button[@title='Advance Search']")
    public WebElement GL_AdvanceSearchBtn;
    @FindBy(xpath = "//input[@placeholder='Search']")
    public WebElement GL_SearchInp;
    @FindBy(css = "button[style=\"border-radius: 50%; right: 2vh;\"]")
    public WebElement GL_SearchBtn;
    @FindBy(css = "button[style=\"border-radius: 50%; right: 1vh;\"]")
    public WebElement GL_FilterBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement GL_CloseSearchBtn;

    @FindBy(xpath = "(//i[contains(@class, 'dots')])[1]")
    public WebElement GL_editDeleteBtn;
    @FindBy(xpath = "//span[text()='Delete']")
    public WebElement GL_DeleteBtn;
    @FindBy(xpath = "//span[text()='Edit']")
    public WebElement GL_EditBtn;
    //Edit Form
    @FindBy(xpath = "//input[@name='name']")
    public WebElement Edit_GroupNameBtn;
    @FindBy(xpath = "//button[@aria-label='Cancel']")
    public WebElement Edit_CancelBtn;
    @FindBy(xpath = "//button[@aria-label='Save']")
    public WebElement Edit_SaveBtn;
    @FindBy(xpath = "//button[@aria-label='Close']")
    public WebElement Edit_CloseBtn;

    //Assign User To Group
    @FindBy(xpath = "//span[text()='Assign User to Group']")
    public WebElement AssignUserToGroupPage;
    @FindBy(xpath = "//span[text()='Select Group']")
    public WebElement SelectGroupDropdown;
    @FindBy(xpath = "(//input[@placeholder='Search'])[2]")
    public WebElement SearchGroupInp;
    @FindBy(xpath = "(//input[@placeholder='Search'])[1]")
    public WebElement AUTG_SearchInp;
    //Transfer Buttons
    @FindBy(xpath = "(//div[contains(@class, 'transfer')]//child::button)[1]")
    public WebElement TransferOneBtn;
    @FindBy(xpath = "(//div[contains(@class, 'transfer')]//child::button)[2]")
    public WebElement TransferAllBtn;
    @FindBy(xpath = "(//div[contains(@class, 'transfer')]//child::button)[3]")
    public WebElement TransferBackOneBtn;
    @FindBy(xpath = "(//div[contains(@class, 'transfer')]//child::button)[4]")
    public WebElement TransferBackAllBtn;

    public WebElement getWebElement(String element) {
        switch (element) {
            // User List Page

            case "LanguageOption":
                return LanguageOption;
            case "TimeZoneOption":
                return TimeZoneOption;
            case "UserListPage":
                return UserListPage;
            case "AddUserBtn":
                return AddUserBtn;
            case "UsernameInp":
                return UsernameInp;
            case "FirstNameInp":
                return FirstNameInp;
            case "LastNameInp":
                return LastNameInp;
            case "emailInp":
                return emailInp;
            case "companyInp":
                return companyInp;
            case "departmentInp":
                return departmentInp;
            case "jobTitleInp":
                return jobTitleInp;
            case "tagInp":
                return tagInp;
            case "TimeZoneDropdown":
                return TimeZoneDropdown;
            case "LanguageDropdown":
                return LanguageDropdown;
            case "LandingPageDropdown":
                return LandingPageDropdown;
            case "AccessTypeDropdown":
                return AccessTypeDropdown;
            case "DateFormatDropdown":
                return DateFormatDropdown;
            case "DescriptionInp":
                return DescriptionInp;
            case "PasswordSection":
                return PasswordSection;
            case "PasswordInp":
                return PasswordInp;
            case "ConfirmPasswordInp":
                return ConfirmPasswordInp;
            case "TemporaryCheckbox":
                return TemporaryCheckbox;
            case "ConfirmUserBtn":
                return ConfirmUserBtn;
            case "CloseUserFormBtn":
                return CloseUserFormBtn;
            case "FieldRequiredMsg":
                return FieldRequiredMsg;
            case "UL_ImportBtn":
                return UL_ImportBtn;
            case "UL_ExportBtn":
                return UL_ExportBtn;
            case "UL_AdvanceSearchBtn":
                return UL_AdvanceSearchBtn;
            case "UL_SearchInp":
                return UL_SearchInp;
            case "UL_SearchBtn":
                return UL_SearchBtn;
            case "UL_FilterBtn":
                return UL_FilterBtn;
            case "UL_CloseSearchBtn":
                return UL_CloseSearchBtn;
            case "UserNameFilter":
                return UserNameFilter;
            case "FirstNameFilter":
                return FirstNameFilter;
            case "LastNameFilter":
                return LastNameFilter;
            case "EmailFilter":
                return EmailFilter;
            case "editDeleteBtn":
                return editDeleteBtn;
            case "EditBtn":
                return EditBtn;
            case "FirstPageBtn":
                return FirstPageBtn;
            case "PreviousPageBtn":
                return PreviousPageBtn;
            case "NextPageBtn":
                return NextPageBtn;
            case "LastPageBtn":
                return LastPageBtn;
            case "PageDropdown":
                return PageDropdown;
            case "Page10":
                return Page10;
            case "Page25":
                return Page25;
            case "Page50":
                return Page50;
            // Group List Page
            case "GroupListPage":
                return GroupListPage;
            case "AddGroupBtn":
                return AddGroupBtn;
            case "GroupNameBtn":
                return GroupNameBtn;
            case "CancelBtn":
                return CancelBtn;
            case "AddBtn":
                return AddBtn;
            case "CloseBtn":
                return CloseBtn;
            case "GL_ImportBtn":
                return GL_ImportBtn;
            case "GL_ExportBtn":
                return GL_ExportBtn;
            case "GL_AdvanceSearchBtn":
                return GL_AdvanceSearchBtn;
            case "GL_SearchInp":
                return GL_SearchInp;
            case "GL_SearchBtn":
                return GL_SearchBtn;
            case "GL_FilterBtn":
                return GL_FilterBtn;
            case "GL_CloseSearchBtn":
                return GL_CloseSearchBtn;
            case "GL_editDeleteBtn":
                return GL_editDeleteBtn;
            case "GL_DeleteBtn":
                return GL_DeleteBtn;
            case "GL_EditBtn":
                return GL_EditBtn;
            case "Edit_GroupNameBtn":
                return Edit_GroupNameBtn;
            case "Edit_CancelBtn":
                return Edit_CancelBtn;
            case "Edit_SaveBtn":
                return Edit_SaveBtn;
            case "Edit_CloseBtn":
                return Edit_CloseBtn;
            // Assign User To Group
            case "AssignUserToGroupPage":
                return AssignUserToGroupPage;
            case "SelectGroupDropdown":
                return SelectGroupDropdown;
            case "SearchGroupInp":
                return SearchGroupInp;
            case "AUTG_SearchInp":
                return AUTG_SearchInp;
            case "TransferOneBtn":
                return TransferOneBtn;
            case "TransferAllBtn":
                return TransferAllBtn;
            case "TransferBackOneBtn":
                return TransferBackOneBtn;
            case "TransferBackAllBtn":
                return TransferBackAllBtn;

        }
        return null;
    }



}
