export interface BankAccountFormData {
  accountName: string;
  accountNumber: string;
  iban: string;
  bankName: string;
  accountType: string;
  currencyType: string;
  branchProvince: string;
  branchName: string;
  branchCode: string;
  openingDate: Date | null;
  closingDate: Date | null;
  faxAddress: string;
  merchantNumber: string;
  blockedDays: string;
  transactionFee: string;
  posType: string;
}

export interface BankAccountTableData {
  uid: string;
  accountName: string;
  bankName: string;
  accountType: string;
  branchName: string;
  iban: string;
  openingDate: string;
  closingDate: string;
  status: string;
}

export interface BankAccountRawData {
  uid: string;
  accountName: string;
  accountNumber: string;
  bankName: string;
  branchName: string;
  branchCity: string;
  branchCode: string;
  iban: string;
  openingDate: string;
  closingDate: string;
  faxAddress: string;
  isDeleted: boolean;
  BankAccountType: Array<{
    uid: string;
    name: string;
  }>;
  merchantNumber: string;
  blockedDays: string;
  transactionFee: string;
  posType: string;
}

export interface AccountTypeFormData {
  name: string;
  description?: string;
}

export interface AccountType {
  id: string;
  name: string;
  description?: string;
}

export interface HumanType {
  sgkUserName: string;
  sgkPassword: string;
  ssgmRegistrationNo: string;
}
