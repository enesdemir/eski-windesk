package Pages._2_MyWorkPlace;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

public class MyWorkList extends Parent {
    public MyWorkList() {
        PageFactory.initElements(GWD.getDriver(), this);
    }

    @FindBy(xpath = "//button[@title='Create Task']")
    public WebElement addButton;

    @FindBy(xpath = "//span[text()=\"Select\"]")
    public WebElement selectTypeDropdown;

    @FindBy(xpath = "//li[@aria-label=\"Fault\"]")
    public WebElement faultOption;

    @FindBy(xpath = "//li[@aria-label=\"Issue\"]")
    public WebElement issueOption;

    @FindBy(xpath = "//li[@aria-label=\"Additional Service\"]")
    public WebElement additionalServiceOption;

    @FindBy(xpath = "(//button[@aria-label='Close'])[2]")
    public WebElement closeButton;

    @FindBy(xpath = "//input[@name='name']")
    public WebElement summaryInput;

    @FindBy(xpath = "//span[text()='Select Requested By']")
    public WebElement requestedByDropdown;

    @FindBy(xpath = "(//li[@class='p-dropdown-item'])[1]")
    public WebElement requestedByOption;

    @FindBy(xpath = "//h5[text()='Location']//following-sibling::div")
    public WebElement locationDropdown;

    @FindBy(xpath = "(//button[@aria-label=\"Expand\"])[1]")
    public WebElement oto1;

    @FindBy(xpath = "(//button[@class=\"p-tree-toggler p-link\"])[3]")
    public WebElement oto2;

    @FindBy(xpath = "(//button[@class=\"p-tree-toggler p-link\"])[4]")
    public WebElement oto3;

    @FindBy(xpath = "(//span[text()=\"ŞO-A01-05 / Bekleme Alanı\"])[1]")
    public WebElement locationOption;

    @FindBy(css = "textarea[name=description]")
    public WebElement descriptionInput;

    @FindBy(xpath = "//button[@title=\"Submit\"]")
    public WebElement submitButton;

    @FindBy(xpath = "//span[text()=\"Successful\"]")
    public WebElement successMessage;

    @FindBy(xpath = "(//p[text()=\"This field is required\"])[1]")
    public WebElement requiredMessage;

    @FindBy(xpath = "//input[@placeholder=\"Search\"]")
    public WebElement locationSearchInput;

//MY WORK LIST PAGE COMPONENTS (not form)

    @FindBy(xpath = "//span[text()=\"My Works\"]")
    public WebElement myWorksTab;

    @FindBy(xpath = "//span[text()=\"Our Works\"]")
    public WebElement ourWorksTab;

    @FindBy(xpath = "//span[text()=\"Pending Works\"]")
    public WebElement pendingWorksTab;

    @FindBy(xpath = "//i[@title=\"Very High Priority Tasks\"]")
    public WebElement highPriorityTasksFilter;


    //WITHIN THE WO

    @FindBy(xpath = "//p[text()=\"Summary\"]")
    public WebElement summaryTab;

    @FindBy(xpath = "//p[text()=\"Detail\"]")
    public WebElement detailTab;

    @FindBy(xpath = "//p[text()=\"History\"]")
    public WebElement historyTab;

    @FindBy(xpath = "//span[text()=\"Efforts\"]")
    public WebElement effortsSection;

    @FindBy(xpath = "//span[text()=\"Resources\"]")
    public WebElement resourcesSection;

    @FindBy(xpath = "//span[text()=\"Notes\"]")
    public WebElement notesSection;

    @FindBy(xpath = "//span[text()=\"Documents\"]")
    public WebElement documentsSection;

    @FindBy(xpath = "//span[text()=\"Resource Requests\"]")
    public WebElement resourceRequestsSection;

    @FindBy(xpath = "//span[text()=\"Delivered Resources List\"]")
    public WebElement deliveredResourcesListSection;

    /////////////////////////////////////////////////////////////////////////

    @FindBy(xpath = "//span[text()=\"Assign to Other User\"]")
    public WebElement assignToOtherUserButton;

    @FindBy(xpath = "//div[@aria-label=\"Select User\"]")
    public WebElement selectUserDropdown;

    @FindBy(xpath = "//li[text()=\"user1\"]")
    public WebElement selectUserOption;

    @FindBy(xpath = "//button[contains(@class, \"p-button-success\")]")
    public WebElement selectUserSubmitButton;

    @FindBy(xpath = "//*[@id=\"pr_id_730_content\"]/div/div/div[2]/div/div/div[2]/ul/li[3]")
    public WebElement effortButton;


    @FindBy(id = "startDate")
    public WebElement startDateInput;

    @FindBy(id = "endDate")
    public WebElement endDateInput;

    @FindBy(xpath = "//td[@class=\"p-datepicker-today\"]")
    public WebElement todayButton;

    @FindBy(xpath = "(//div[@class=\"p-dropdown-trigger\"])[5]")
    public WebElement typeDropdown;

    @FindBy(xpath = "//li[text()=\"Way\"]")
    public WebElement wayTypeOption;

    @FindBy(xpath = "//button[@class=\"p-button p-component p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2 p-button-icon-only p-button-rounded\"]")
    public WebElement effortSubmitButton;

    @FindBy(xpath = "//span[text()=\"Resource\"]")
    public WebElement resourceButton;

    @FindBy(id = "resource")
    public WebElement materialsListDropdown;

    @FindBy(xpath = "(//ul[@class=\"p-dropdown-items\"])[1]")
    public WebElement materialListOption;

    @FindBy(id = "amount")
    public WebElement resourceAmountInput;

    @FindBy(xpath = "//button[@class=\"p-button p-component p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2 p-button-icon-only p-button-rounded\"]")
    public WebElement resourceSubmitButton;

    @FindBy(xpath = "//span[text()=\"Resource Request\"]")
    public WebElement resourceRequestButton;

    @FindBy(xpath = "//input[@name=\"taskName\"]")
    public WebElement subjectInput;

    @FindBy(xpath = "//textarea[@name=\"description\"]")
    public WebElement detailInput;

    @FindBy(xpath = "(//div[@class=\"p-dropdown-trigger\"])[5]")
    public WebElement resourceListDropdown;

    @FindBy(id = "amount")
    public WebElement resourceRequestAmountInput;

    @FindBy(xpath = "//button[@class=\"p-button p-component p-button p-component p-button-icon-only p-button-rounded p-button-success mr-2 p-button-icon-only p-button-rounded\"]")
    public WebElement resourceRequestSubmitButton;

    @FindBy(xpath = "//span[text()=\"Add Document\"]")
    public WebElement addDocumentButton;

    @FindBy(xpath = "//span[text()=\"Add Note\"]")
    public WebElement addNoteButton;

    @FindBy(xpath = "//span[text()=\"Create PDF\"]")
    public WebElement createPDFButton;

    @FindBy(xpath = "(//tr[@role=\"row\"])[3]")
    public WebElement workOrderOption;

    @FindBy(xpath = "//div[@class=\"font-bold\"]")
    public WebElement historyTabClicked;

    @FindBy(xpath = "//span[text()=\"Start Date\"]")
    public WebElement effortsOpened;

    @FindBy(xpath = "//span[text()=\"Used Amount\"]")
    public WebElement resourcesOpened;

    @FindBy(xpath = "//div[text()=\"Notes Not Found\"]")
    public WebElement notesOpened;

    @FindBy(xpath = "//span[text()=\"Spare Parts\"]")
    public WebElement resourceRequestsOpened;

    @FindBy(xpath = "//span[text()=\"Spare Parts\"]")
    public WebElement deliveredResourcesListOpened;












    public WebElement getWebElement(String element) {
        switch (element) {
            case "addButton":
                return addButton;
            case "selectTypeDropdown":
                return selectTypeDropdown;
            case "faultOption":
                return faultOption;
            case "issueOption":
                return issueOption;
            case "additionalServiceOption":
                return additionalServiceOption;
            case "closeButton":
                return closeButton;
            case "summaryInput":
                return summaryInput;
            case "requestedByDropdown":
                return requestedByDropdown;
            case "requestedByOption":
                return requestedByOption;
            case "locationDropdown":
                return locationDropdown;
            case "oto1":
                return oto1;
            case "oto2":
                return oto2;
            case "oto3":
                return oto3;
            case "locationOption":
                return locationOption;
            case "descriptionInput":
                return descriptionInput;
            case "submitButton":
                return submitButton;
            case "successMessage":
                return successMessage;
            case "requiredMessage":
                return requiredMessage;
            case "locationSearchInput":
                return locationSearchInput;
            case "myWorksTab":
                return myWorksTab;
            case "ourWorksTab":
                return ourWorksTab;
            case "pendingWorksTab":
                return pendingWorksTab;
            case "highPriorityTasksFilter":
                return highPriorityTasksFilter;
            case "summaryTab":
                return summaryTab;
            case "detailTab":
                return detailTab;
            case "historyTab":
                return historyTab;
            case "effortsSection":
                return effortsSection;
            case "resourcesSection":
                return resourcesSection;
            case "notesSection":
                return notesSection;
            case "documentsSection":
                return documentsSection;
            case "resourceRequestsSection":
                return resourceRequestsSection;
            case "deliveredResourcesListSection":
                return deliveredResourcesListSection;
            case "assignToOtherUserButton":
                return assignToOtherUserButton;
            case "selectUserDropdown":
                return selectUserDropdown;
            case "selectUserOption":
                return selectUserOption;
            case "selectUserSubmitButton":
                return selectUserSubmitButton;

            case "effortButton":
                return effortButton;
            case "startDateInput":
                return startDateInput;
            case "endDateInput":
                return endDateInput;
            case "todayButton":
                return todayButton;
            case "typeDropdown":
                return typeDropdown;
            case "wayTypeOption":
                return wayTypeOption;
            case "effortSubmitButton":
                return effortSubmitButton;
            case "resourceButton":
                return resourceButton;
            case "materialsListDropdown":
                return materialsListDropdown;
            case "materialListOption":
                return materialListOption;
            case "resourceAmountInput":
                return resourceAmountInput;
            case "resourceSubmitButton":
                return resourceSubmitButton;
            case "resourceRequestButton":
                return resourceRequestButton;
            case "subjectInput":
                return subjectInput;
            case "detailInput":
                return detailInput;
            case "resourceListDropdown":
                return resourceListDropdown;
            case "resourceRequestAmountInput":
                return resourceRequestAmountInput;
            case "resourceRequestSubmitButton":
                return resourceRequestSubmitButton;
            case "addDocumentButton":
                return addDocumentButton;
            case "addNoteButton":
                return addNoteButton;
            case "createPDFButton":
                return createPDFButton;
            case "workOrderOption":
                return workOrderOption;
            case "historyTabClicked":
                return historyTabClicked;

            case "effortsOpened":
                return effortsOpened;
            case "resourcesOpened":
                return resourcesOpened;
            case "notesOpened":
                return notesOpened;
            case "resourceRequestsOpened":
                return resourceRequestsOpened;
            case "deliveredResourcesListOpened":
                return deliveredResourcesListOpened;

        }
        return null;
    }



}
