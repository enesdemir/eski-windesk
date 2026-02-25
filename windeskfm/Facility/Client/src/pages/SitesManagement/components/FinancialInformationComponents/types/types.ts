export interface FinanceSettingData {
  contractStartDate?: Date | null;
    contractEndDate?: Date | null;
    onlineTaxUserName?: string;
    onlineTaxPassword?: string;
    withholdingTaxStatus?: string;
    eyLogoServiceCustomerCode?: string;
    eyLogoDebtCustomerCode?: string;
    cizgiSiteId?: string;
  }

  export interface HumanSettingData {
    sgkUserName?: string;
    sgkPassword?: string;
    ssgmRegistrationNo?: string;
    bordroPlusCompanyCode?: string;
  }