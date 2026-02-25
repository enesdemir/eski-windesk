package Pages._3_Asset;

import Pages.Parent;
import Utilities.GWD;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.FindBy;
import org.openqa.selenium.support.PageFactory;

    public class TypeDefinition extends Parent {
        public TypeDefinition() {
            PageFactory.initElements(GWD.getDriver(), this);
        }

        @FindBy(xpath = "//span[text()=\"Type Definition\"]")
        public WebElement typeDefinitionPage;

        @FindBy(xpath = "//button[@title=\"Import\"]")
        public WebElement importButton;

        @FindBy(xpath = "//span[text()=\"Select File\"]")
        public WebElement selectFileButton;

        @FindBy(xpath = "//button[@aria-label=\"Upload\"]")
        public WebElement uploadButton;

        @FindBy(xpath = "(//span[text()=\"Cancel\"])[3]")
        public WebElement cancelButton;

        @FindBy(xpath = "//button[@title=\"Export\"]")
        public WebElement exportButton;

        @FindBy(xpath = "//div[@class=\"p-multiselect-trigger\"]")
        public WebElement selectTypeDropdown;

        @FindBy(xpath = "//span[text()=\"resource\"]")
        public WebElement selectTypeOption;

        @FindBy(xpath = "//button[@aria-label=\"Export\"]")
        public WebElement submitExportButton;

        @FindBy(xpath = "//button[@title='Add Type']")
        public WebElement addButton;

        //Add Component Form

        @FindBy(id = "ClientTypeFormDescriptionInputText")
        public WebElement descriptionInput;

        @FindBy(xpath = "//div[@aria-label=\"Select Type\"]")
        public WebElement typesDropdown;

        @FindBy(xpath = "//div[@class=\"p-treeselect-trigger\"][1]")
        public WebElement locationDropdown;

        @FindBy(xpath = "(//button[@aria-label='Expand'])[1]")
        public WebElement oto;

        @FindBy(xpath = "(//div[@class='p-treenode-content p-treenode-selectable'])[2]")
        public WebElement locationOption;

        @FindBy(xpath = "//button[@aria-label=\"Add\"]")
        public WebElement submitButton;

        @FindBy(xpath = "(//button[@aria-label=\"Close\"])[1]")
        public WebElement closeButton;

        @FindBy(xpath = "//span[text()=\"Images\"]")
        public WebElement imagesTab;

        @FindBy(xpath = "(//span[text()=\"Choose\"])[1]")
        public WebElement chooseImages;

        @FindBy(xpath = "(//button[@aria-label=\"Cancel\"])[1]")
        public WebElement cancelImages;

        @FindBy(xpath = "//span[text()=\"Documents\"]")
        public WebElement documentsTab;

        @FindBy(xpath = "(//span[text()=\"Choose\"])[2]")
        public WebElement chooseDocuments;

        @FindBy(xpath = "(//button[@aria-label=\"Cancel\"])[2]")
        public WebElement cancelDocuments;


        @FindBy(xpath = "//button[@class=\"p-button p-component ml-6 p-button-rounded p-button-secondary p-button-text p-button-icon-only\"]")
        public WebElement moreColumnsButton;

        @FindBy(xpath = "//div[@class=\"p-multiselect-trigger\"]")
        public WebElement selectColumnDropdown;

        @FindBy(xpath = "(//li[@class=\"p-multiselect-item\"])[1]\n")
        public WebElement columnOption;

        @FindBy(xpath = "(//span[@class=\"p-column-title\"])[9]")
        public WebElement columnAdded;


        @FindBy(xpath = "//button[@title=\"Advance Search\"]")
        public WebElement globalSearchButton;

        @FindBy(xpath = "//button[@title=\"Search\"]")
        public WebElement searchButton;

        @FindBy(xpath = "//button[@title=\"Reset Filter\"]")
        public WebElement textClear;

        @FindBy(xpath = "//input[@placeholder=\"Search\"]")
        public WebElement searchInput;

        @FindBy(xpath = "(//i[contains(@class, \"three-dots\")])[3]")
        public WebElement threeDots;



        @FindBy(xpath = "//span[text()=\"Edit\"]")
        public WebElement editButton;

        @FindBy(xpath = "//button[@aria-label=\"Save\"]")
        public WebElement saveButton;

        @FindBy(xpath = "//span[text()=\"Delete\"]")
        public WebElement deleteButton;

        @FindBy(xpath = "//button[@aria-label=\"Yes\"]")
        public WebElement yes;

        @FindBy(xpath = "//button[@aria-label=\"No\"]")
        public WebElement no;

        @FindBy(xpath = "//span[text()=\"Clone\"]")
        public WebElement clone;

        @FindBy(xpath = "//button[@aria-label=\"Create From This Template\"]\n")
        public WebElement createFromThisTemplateButton;

        @FindBy(xpath = "//span[text()=\"Successful\"]")
        public WebElement successMessage;



        @FindBy(xpath = "//*[@id=\"ClientTypeFormCategoryBox\"]/div/div[2]/div")
        public WebElement categoryDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormTypeCategoryBox\"]/div/div[2]/div")
        public WebElement typeCategoryDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormSuperSetDropdown\"]/div[3]")
        public WebElement superSetDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormAssetTypeBox\"]/div/div[3]")
        public WebElement assetTypeDropdown;


        @FindBy(xpath = "//*[@id=\"ClientTypeFormCreatedByBox\"]/div/div[3]")
        public WebElement createdByDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormManufacturerBox\"]/div/div[3]")
        public WebElement manufacturerDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormBrandBox\"]/div/div[3]")
        public WebElement brandDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormModelNumberInputText\"]")
        public WebElement modelNumberInput;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormWarrantyGuarantorPartsBox\"]/div/div[3]")
        public WebElement warrantyGuarantorPartsDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormWarrantyDurationPartsInputText\"]")
        public WebElement warrantyDurationPartsInput;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormWarrantyGuarantorLabor\"]/div/div[3]")
        public WebElement warrantyGuarantorLaborDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormWarrantyDurationLaborInputText\"]")
        public WebElement warrantyDurationLaborInput;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormSelectWarrantyDurationUnitBox\"]/div/div[3]")
        public WebElement warrantyDurationUnitDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormSelectMeasurementUnitBox\"]/div/div[3]")
        public WebElement measurementUnitDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormSelectDurationUnitBox\"]/div/div[3]")
        public WebElement durationUnitDropdown;

        @FindBy(xpath = "//*[@id=\"ClientTypeFormModelReferenceInputText\"]")
        public WebElement modelReferenceInput;



        @FindBy(xpath = "//span[text()=\" Electric\"]")
        public WebElement typeCategoryOption;

        @FindBy(xpath = "//li[@aria-label=\"Component\"]\n")
        public WebElement superSetOption;
        @FindBy(xpath = "//li[@aria-label=\"Fixed\"]\n")
        public WebElement assetTypeOption;

        @FindBy(xpath = "//li[text()=\"windesk.fm@ifm.gov.tr\"]")
        public WebElement createdByOption;

        @FindBy(xpath = "/html/body/div[4]/div[2]/ul/li")
        public WebElement manufacturerOption;

        @FindBy(xpath = "//input[@placeholder=\"Search\"]\n")
        public WebElement searchManufacturer;

        @FindBy(xpath = "//span[text()=\"ABB\"]\n")
        public WebElement brandOption;

        @FindBy(xpath = "//li[text()=\"windesk.fm@ifm.gov.tr\"]")
        public WebElement warrantyGuarantorPartsOption;

        @FindBy(xpath = "//li[text()=\"windesk.fm@ifm.gov.tr\"]")
        public WebElement warrantyGuarantorLaborOption;

        @FindBy(xpath = "//li[@aria-label=\"Day\"]")
        public WebElement warrantyDurationUnitOption;

        @FindBy(xpath = "//li[@aria-label=\"Acre\"]")
        public WebElement measurementUnitOption;

        @FindBy(xpath = "//li[@aria-label=\"Day\"]")
        public WebElement durationUnitOption;

        @FindBy(xpath = "//span[text()=\" Equipment and Furnishings\"]")
        public WebElement categoryOption;


        @FindBy(xpath = "(//p[text()=\"This field is required\"])[1]")
        public WebElement requiredMessage;


        @FindBy(xpath="(//span[@class=\"p-dropdown-label p-inputtext\"])[3]")
        public WebElement pageDropdown;

        @FindBy(xpath="//li[@aria-label='10']")
        public WebElement tenPerPage;

        @FindBy(xpath="//li[@aria-label='25']")
        public WebElement twentyFivePerPage;

        @FindBy(xpath="//li[@aria-label='50']")
        public WebElement fiftyPerPage;

        @FindBy(xpath="(//div[@class=\"p-checkbox-box\"])[18]")
        public WebElement warrantyDurationPartsCheckbox;

        @FindBy(xpath="//span[text()=\"Warranty Duration Parts\"]\n")
        public WebElement warrantyDurationPartsColOption;

        @FindBy(xpath="(//span[text()=\"Material\"])[2]")
        public WebElement materialColumn;

        @FindBy(xpath="(//span[text()=\"Material\"])[1]")
        public WebElement materialColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Features\"]")
        public WebElement featuresColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Expected Life\"]")
        public WebElement expectedLifeColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Code Performance\"]")
        public WebElement codePerformanceColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Nominal Height\"]")
        public WebElement nominalHeightColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Nominal Length\"]")
        public WebElement nominalLengthColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Nominal Width\"]")
        public WebElement nominalWidthColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Replacement Cost\"]")
        public WebElement replacementCostColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Shape\"]")
        public WebElement shapeColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Size\"]")
        public WebElement sizeColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Tag\"]")
        public WebElement tagColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Class Name\"]")
        public WebElement classNameColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Measurement Unit\"]")
        public WebElement measurementUnitColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Sustainability Performance\"]")
        public WebElement sustainabilityPerformanceColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Warranty\"]")
        public WebElement warrantyColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Warranty Duration Labor\"]")
        public WebElement warrantyDurationLaborColumnCheckbox;

        @FindBy(xpath="//span[text()=\"Warranty Duration Parts\"]")
        public WebElement warrantyDurationPartsColumnCheckbox;


        @FindBy(xpath="(//span[text()=\"Features\"])[2]")
        public WebElement featuresColumn;

        @FindBy(xpath="(//span[text()=\"Expected Life\"])[2]")
        public WebElement expectedLifeColumn;

        @FindBy(xpath="(//span[text()=\"Code Performance\"])[2]")
        public WebElement codePerformanceColumn;

        @FindBy(xpath="(//span[text()=\"Nominal Height\"])[2]")
        public WebElement nominalHeightColumn;

        @FindBy(xpath="(//span[text()=\"Nominal Length\"])[2]")
        public WebElement nominalLengthColumn;

        @FindBy(xpath="(//span[text()=\"Nominal Width\"])[2]")
        public WebElement nominalWidthColumn;

        @FindBy(xpath="(//span[text()=\"Replacement Cost\"])[2]")
        public WebElement replacementCostColumn;

        @FindBy(xpath="(//span[text()=\"Shape\"])[2]")
        public WebElement shapeColumn;

        @FindBy(xpath="(//span[text()=\"Size\"])[2]")
        public WebElement sizeColumn;

        @FindBy(xpath="(//span[text()=\"Tag\"])[2]")
        public WebElement tagColumn;

        @FindBy(xpath="(//span[text()=\"Class Name\"])[2]")
        public WebElement classNameColumn;

        @FindBy(xpath="(//span[text()=\"Measurement Unit\"])[2]")
        public WebElement measurementUnitColumn;

        @FindBy(xpath="(//span[text()=\"Sustainability Performance\"])[2]")
        public WebElement sustainabilityPerformanceColumn;

        @FindBy(xpath="(//span[text()=\"Warranty\"])[2]")
        public WebElement warrantyColumn;

        @FindBy(xpath="(//span[text()=\"Warranty Duration Labor\"])[2]")
        public WebElement warrantyDurationLaborColumn;

        @FindBy(xpath="(//span[text()=\"Warranty Duration Parts\"])[2]")
        public WebElement warrantyDurationPartsColumn;




        public WebElement getWebElement(String element) {
            switch (element) {
                case "typeDefinitionPage":
                    return typeDefinitionPage;

                case "importButton":
                    return importButton;

                case "selectFileButton":
                    return selectFileButton;

                case "uploadButton":
                    return uploadButton;

                case "cancelButton":
                    return cancelButton;

                case "exportButton":
                    return exportButton;

                case "selectTypeDropdown":
                    return selectTypeDropdown;

                case "selectTypeOption":
                    return selectTypeOption;

                case "submitExportButton":
                    return submitExportButton;

                case "addButton":
                    return addButton;

                case "descriptionInput":
                    return descriptionInput;

                case "typesDropdown":
                    return typesDropdown;

                case "locationDropdown":
                    return locationDropdown;

                case "oto":
                    return oto;

                case "locationOption":
                    return locationOption;


                case "submitButton":
                    return submitButton;

                case "closeButton":
                    return closeButton;

                case "imagesTab":
                    return imagesTab;

                case "chooseImages":
                    return chooseImages;

                case "cancelImages":
                    return cancelImages;

                case "documentsTab":
                    return documentsTab;

                case "chooseDocuments":
                    return chooseDocuments;

                case "cancelDocuments":
                    return cancelDocuments;

                case "moreColumnsButton":
                    return moreColumnsButton;

                case "selectColumnDropdown":
                    return selectColumnDropdown;

                case "columnOption":
                    return columnOption;

                case "columnAdded":
                    return columnAdded;

                case "globalSearchButton":
                    return globalSearchButton;

                case "searchButton":
                    return searchButton;

                case "textClear":
                    return textClear;

                case "searchInput":
                    return searchInput;

                case "threeDots":
                    return threeDots;

                case "editButton":
                    return editButton;

                case "saveButton":
                    return saveButton;

                case "deleteButton":
                    return deleteButton;

                case "yes":
                    return yes;

                case "no":
                    return no;

                case "clone":
                    return clone;

                case "createFromThisTemplateButton":
                    return createFromThisTemplateButton;

                case "successMessage":
                    return successMessage;

                case "categoryDropdown":
                    return categoryDropdown;

                case "typeCategoryDropdown":
                    return typeCategoryDropdown;

                case "superSetDropdown":
                    return superSetDropdown;

                case "assetTypeDropdown":
                    return assetTypeDropdown;

                case "createdByDropdown":
                    return createdByDropdown;

                case "manufacturerDropdown":
                    return manufacturerDropdown;

                case "brandDropdown":
                    return brandDropdown;

                case "modelNumberInput":
                    return modelNumberInput;

                case "warrantyGuarantorPartsDropdown":
                    return warrantyGuarantorPartsDropdown;

                case "warrantyDurationPartsInput":
                    return warrantyDurationPartsInput;

                case "warrantyGuarantorLaborDropdown":
                    return warrantyGuarantorLaborDropdown;

                case "warrantyDurationLaborInput":
                    return warrantyDurationLaborInput;

                case "warrantyDurationUnitDropdown":
                    return warrantyDurationUnitDropdown;

                case "measurementUnitDropdown":
                    return measurementUnitDropdown;

                case "durationUnitDropdown":
                    return durationUnitDropdown;

                case "modelReferenceInput":
                    return modelReferenceInput;


                case "typeCategoryOption":
                    return typeCategoryOption;

                case "superSetOption":
                    return superSetOption;

                case "assetTypeOption":
                    return assetTypeOption;

                case "createdByOption":
                    return createdByOption;

                case "manufacturerOption":
                    return manufacturerOption;


                case "searchManufacturer":
                    return searchManufacturer;


                case "brandOption":
                    return brandOption;

                case "warrantyGuarantorPartsOption":
                    return warrantyGuarantorPartsOption;

                case "warrantyGuarantorLaborOption":
                    return warrantyGuarantorLaborOption;

                case "warrantyDurationUnitOption":
                    return warrantyDurationUnitOption;

                case "measurementUnitOption":
                    return measurementUnitOption;

                case "durationUnitOption":
                    return durationUnitOption;

                case "categoryOption":
                    return categoryOption;

                case "requiredMessage":
                    return requiredMessage;

                case "pageDropdown":
                    return pageDropdown;

                case "tenPerPage":
                    return tenPerPage;

                case "twentyFivePerPage":
                    return twentyFivePerPage;

                case "fiftyPerPage":
                    return fiftyPerPage;

                case "warrantyDurationPartsCheckbox":
                    return warrantyDurationPartsCheckbox;

                case "warrantyDurationPartsColOption":
                    return warrantyDurationPartsColOption;

                case "materialColumnCheckbox":
                    return materialColumnCheckbox;

                case "featuresColumnCheckbox":
                    return featuresColumnCheckbox;

                case "expectedLifeColumnCheckbox":
                    return expectedLifeColumnCheckbox;

                case "codePerformanceColumnCheckbox":
                    return codePerformanceColumnCheckbox;

                case "nominalHeightColumnCheckbox":
                    return nominalHeightColumnCheckbox;

                case "nominalLengthColumnCheckbox":
                    return nominalLengthColumnCheckbox;

                case "nominalWidthColumnCheckbox":
                    return nominalWidthColumnCheckbox;

                case "replacementCostColumnCheckbox":
                    return replacementCostColumnCheckbox;

                case "shapeColumnCheckbox":
                    return shapeColumnCheckbox;

                case "sizeColumnCheckbox":
                    return sizeColumnCheckbox;

                case "tagColumnCheckbox":
                    return tagColumnCheckbox;

                case "classNameColumnCheckbox":
                    return classNameColumnCheckbox;

                case "measurementUnitColumnCheckbox":
                    return measurementUnitColumnCheckbox;

                case "sustainabilityPerformanceColumnCheckbox":
                    return sustainabilityPerformanceColumnCheckbox;

                case "warrantyColumnCheckbox":
                    return warrantyColumnCheckbox;

                case "warrantyDurationLaborColumnCheckbox":
                    return warrantyDurationLaborColumnCheckbox;

                case "warrantyDurationPartsColumnCheckbox":
                    return warrantyDurationPartsColumnCheckbox;


                case "materialColumn":
                    return materialColumn;

                case "featuresColumn":
                    return featuresColumn;
                case "expectedLifeColumn":
                    return expectedLifeColumn;
                case "codePerformanceColumn":
                    return codePerformanceColumn;
                case "nominalHeightColumn":
                    return nominalHeightColumn;
                case "nominalLengthColumn":
                    return nominalLengthColumn;
                case "nominalWidthColumn":
                    return nominalWidthColumn;
                case "replacementCostColumn":
                    return replacementCostColumn;
                case "shapeColumn":
                    return shapeColumn;
                case "sizeColumn":
                    return sizeColumn;
                case "tagColumn":
                    return tagColumn;
                case "classNameColumn":
                    return classNameColumn;
                case "measurementUnitColumn":
                    return measurementUnitColumn;
                case "sustainabilityPerformanceColumn":
                    return sustainabilityPerformanceColumn;
                case "warrantyColumn":
                    return warrantyColumn;
                case "warrantyDurationLaborColumn":
                    return warrantyDurationLaborColumn;
                case "warrantyDurationPartsColumn":
                    return warrantyDurationPartsColumn;

            }
            return null;
        }



    }

