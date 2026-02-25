import commonProps from '../../common/types/common.props.definition';
export default `#graphql

scalar JSON

type Site @node(labels: ["Site"]) {
    ${commonProps}
    name: String
    managementTitle: String
    taxOffice: String
    taxNumber: String
    ownerShipStartDate: String
    transferDate: String
    country: String
    city: String
    cityCode: String
    district: String
    districtCode: String
    neighborhood: String
    avenue: String
    street: String
    postalCode: String
    doorNumber: String
    emails: [String]
    phoneNumbers: [String]
    contractorCompany: String
    siteBankNumber: Int
    Address: [Address!]! @relationship(type: "PARENT_OF", direction: OUT)
    BankAccount: [BankAccount!]! @relationship(type: "PARENT_OF", direction: OUT)
    workSpace: [VirtualWorkSpace!]! @relationship(type: "PARENT_OF", direction: OUT)
    space: [VirtualSpace!]! @relationship(type: "PARENT_OF", direction: OUT)
    SiteSubscription: [SiteSubscription!]! @relationship(type: "PARENT_OF", direction: OUT)
    FinanceSetting: [FinanceSetting!]! @relationship(type: "PARENT_OF", direction: OUT)
    HumanResourcesSetting: [HumanResourcesSetting!]! @relationship(type: "PARENT_OF", direction: OUT)
    Transaction: [Transaction!]! @relationship(type: "PARENT_OF", direction: OUT)
    SiteBusinessInformation:[SiteBusinessInformation!]!  @relationship(type: "HAS_BUSINESS_INFORMATION", direction: OUT)
    Document: [Document!]! @relationship(type: "PARENT_OF", direction: OUT)
    SigningAuthorities: SigningAuthorities @relationship(type: "HAS_SIGNING_AUTHORITIES", direction: OUT)
    CentralPersonnelAuthorities: CentralPersonnelAuthorities @relationship(type: "HAS_CENTRAL_PERSONNEL_AUTHORITIES", direction: OUT)
    BoardMembers: BoardMembers @relationship(type: "HAS_BOARD_MEMBERS", direction: OUT)
    SitePersonnel: SitePersonnel @relationship(type: "HAS_SITE_PERSONNEL", direction: OUT)
    BudgetTree: [BudgetTree!]! @relationship(type: "PARENT_OF", direction: OUT)
    Budget: [Budget!]! @relationship(type: "PARENT_OF", direction: OUT)
    Announcement: [Announcement!]! @relationship(type: "PARENT_OF", direction: IN)
    LimeSurvey: [LimeSurvey!]! @relationship(type: "PARENT_OF", direction: OUT)

}

type Address @node(labels: ["Address"]) {
    ${commonProps}
    country: String
    city: String
    district: String
    neighborhood: String
    avenue: String
    street: String
    postalCode: String
    doorNumber: String
    adaParsel: [String]
    Site: [Site!]! @relationship(type: "PARENT_OF", direction: IN)
}

type BankAccount @node(labels: ["BankAccount"]) {
    ${commonProps}
    accountName: String
    accountNumber: String
    iban: String
    bankName: String
    branchCity: String
    branchName: String
    branchCode: String
    openingDate: String
    closingDate: String
    faxAddress: String
    posType: String
    transactionFee: String
    blockedDays: String
    merchantNumber: String
    BankAccountType: [BankAccountType!]! @relationship(type:"HAS_ACCOUNT_TYPE", direction:OUT) 
    Site: [Site!]! @relationship(type: "PARENT_OF", direction: IN)
    Company: [Company!]! @relationship(type: "PARENT_OF", direction: IN)
}

type BankAccountType @node(labels: ["BankAccountType"]){
    ${commonProps}
    name: String
    description: String
    BankAccount: [BankAccount!]! @relationship(type: "HAS_ACCOUNT_TYPE", direction:IN)
}

type SubscriptionFile @node(labels: ["SubscriptionFile"]) {
    ${commonProps}
    fileName: String
    fileSize: Int
    fileType: String
    fileUrl: String
    uploadDate: LocalDateTime
    SiteSubscription: SiteSubscription! @relationship(type: "PARENT_OF", direction: IN)
}

type SiteSubscription @node(labels: ["SiteSubscription"]) {
    ${commonProps}
    type: String 
    institution: String 
    subscriptionOwner: String 
    block: String  
    description: String 
    operationNumber: String 
    customerNumber: String  
    contractNumber: String 
    installationNumber: String  
    invoiceNumber: String 
    subscriberNumber: String 
    subscriptionStartDate: LocalDateTime  
    subscriptionEndDate: LocalDateTime
    automaticPaymentBankAccount: String 

    files: [SubscriptionFile!]! @relationship(type: "PARENT_OF", direction: OUT)  
    VirtualBuilding: VirtualBuilding! @relationship(type: "PARENT_OF", direction: OUT)
    Site: [Site!]! @relationship(type: "PARENT_OF", direction: IN)
    Document: [Document!]! @relationship(type: "PARENT_OF", direction: OUT)
}


type VirtualBuilding @node(labels: ["Building", "Virtual"]) @mutation(operations: []) {
  referenceId: String!
  SiteSubscription: [SiteSubscription!]! @relationship(type: "PARENT_OF", direction: IN)
}

type VirtualSpace @node(labels: ["Space","Virtual"]) @mutation(operations: []) {
    ${commonProps}
    code: String 
    name: String
    description: String
    key: String
    category: String
    netArea: Float
    architecturalCode: String
    architecturalName: String
    referenceId: String @unique
    Site: Site! @relationship(type: "PARENT_OF", direction: IN)
    Period: [Period!]! @relationship(type: "PARENT_OF", direction: OUT)
    Debt: [Debt!]! @relationship(type: "PARENT_OF", direction: OUT)
}
type VirtualWorkSpace @node(labels: ["WorkSpace","Virtual"]) @mutation(operations: []) {
    uid: ID @id @unique
    createdAt: LocalDateTime
    updatedAt: LocalDateTime 
    isDeleted:Boolean!
    canDelete: Boolean!
    referenceId: String @unique
    Site: Site! @relationship(type: "PARENT_OF", direction: IN)
}

type FinanceSetting @node(labels: ["FinanceSetting"]) {
    ${commonProps}
    contractStartDate: String
   contractEndDate: String
    onlineTaxUserName: String
   onlineTaxPassword: String
   withholdingTaxStatus: String
   eyLogoServiceCustomerCode: String
   eyLogoDebtCustomerCode: String
   cizgiSiteId: String
   Site: [Site!]! @relationship(type: "PARENT_OF", direction: IN)
}

type HumanResourcesSetting @node(labels: ["HumanResourcesSetting"]) {
    ${commonProps}
    sgkUserName: String
    sgkPassword: String
    ssgmRegistrationNo: String
    bordroPlusCompanyCode: String
    Site: [Site!]! @relationship(type: "PARENT_OF", direction: IN)
}

type Transaction @node(labels: ["Transaction"]) {
    ${commonProps}
    advanceClosingDuration: Int # İş Avansı Kapama Süresi (Gün)
    transferDate: String # Devir Tarihi
    logoId: String # Logo ID
    sitePersonnelTransactionLimit: Int # Site Personeli Geçmiş İşlem Kısıtı (Gün)
    siteBankNumber: String # Site Banka Numarası (Borçlandırma Datası)
    cashRegister: Boolean # Nakit Kasa (Kullanılıyor/Kullanılmıyor)
    paymentManagement: Boolean # Ödeme Yönetimi (Kullanılıyor/Kullanılmıyor)
    dailyBankDebtData: Boolean # Günlük Banka Borç Datası (Gönderilsin/Gönderilmesin)
    expenseApprovalProcess: Boolean # Masraf Kalemi Onay Süreçleri (Kullanılıyor/Kullanılmıyor)
    
    defaultSalaryBankAccount: BankAccount @relationship(type: "DEFAULT_SALARY_ACCOUNT", direction: OUT)
    paymentBankAccount: BankAccount @relationship(type: "PAYMENT_ACCOUNT", direction: OUT)
    Site: Site! @relationship(type: "PARENT_OF", direction: IN)
}

enum ManagementTypeEnum {
    TOKI
    EMLAK_KONUT
    OZEL_SITE
    BOGAZICI_DEVIR
    LOCAL_ADMINISTRATION
    MINISTRY_OF_ENVIRONMENT
    EMLAK_PLANLAMA
    AFAD
}

enum ManagementRegionEnum {
    MEDITERRANEAN
    EASTERN_ANATOLIA
    AEGEAN
    SOUTHEASTERN_ANATOLIA
    CENTRAL_ANATOLIA
    BLACK_SEA
    MARMARA
}

enum HeatingMethodEnum {
    NATURAL_GAS
    COAL_HEATING
    INDIVIDUAL_COMBI_BOILER
}

# Site Business

type SiteBusinessInformation @node(labels: ["SiteBusinessInformation"]) {
    ${commonProps}
    
    managementType: ManagementTypeEnum!
    managementRegion: ManagementRegionEnum!
    heatingMethod: HeatingMethodEnum!

    managerId: String
    responsiblePersonnelId: String

    meterReadingCompany: String
    securityCompany: String
    elevatorMaintenanceCompany: String
    legalOffice: String
    besCompany: String

    responsiblePersonnel: String
    siteManager: String

    firstKeyDeliveryDate: LocalDateTime
    landscapeArea: Float

    Site: Site! @relationship(type: "HAS_BUSINESS_INFORMATION", direction: IN)
    VirtualEmployeeManager: [VirtualEmployeeUser!]! @relationship(type: "IS_MANAGER", direction: OUT)
    VirtualEmployeeResponsible: [VirtualEmployeeUser!]! @relationship(type: "IS_RESPONSIBLE_PERSONNEL", direction: OUT)

}

type SigningAuthorities @node(labels: ["SigningAuthorities"]) {
    ${commonProps}
    authorities: [String!]!
    VirtualEmployeeUsers: [VirtualEmployeeUser!]! @relationship(type: "IS_SIGNING_AUTHORITY", direction: OUT)
    Site: Site! @relationship(type: "HAS_SIGNING_AUTHORITIES", direction: IN)
}


type CentralPersonnelAuthorities @node(labels: ["CentralPersonnelAuthorities"]) {
    ${commonProps}
    VirtualEmployeeUsers: [VirtualEmployeeUser!]! @relationship(type: "IS_CENTRAL_PERSONNEL_AUTHORITY", direction: OUT)
    Site: Site! @relationship(type: "HAS_CENTRAL_PERSONNEL_AUTHORITIES", direction: IN)
}

type BoardMembers @node(labels: ["BoardMembers"]) {
    ${commonProps}
    VirtualEmployeeUsers: [VirtualEmployeeUser!]! @relationship(type: "IS_BOARD_MEMBER", direction: OUT)
    Site: Site! @relationship(type: "HAS_BOARD_MEMBERS", direction: IN)
}

type SitePersonnel @node(labels: ["SitePersonnel"]) {
    ${commonProps}
    VirtualEmployeeUsers: [VirtualEmployeeUser!]! @relationship(type: "IS_SITE_PERSONNEL", direction: OUT)
    Site: Site! @relationship(type: "HAS_SITE_PERSONNEL", direction: IN)
}



type VirtualEmployeeUser @node(labels: ["EmployeeUser", "Virtual"]) @mutation(operations: []) {
    ${commonProps}
    referenceId: String @unique
    name: String
    firstName: String
    lastName: String
    email: String
    tag: String
    phone: String
    SigningAuthorities: [SigningAuthorities!]! @relationship(type: "IS_SIGNING_AUTHORITY", direction: IN)
    CentralPersonnelAuthorities: [CentralPersonnelAuthorities!]! @relationship(type: "IS_CENTRAL_PERSONNEL_AUTHORITY", direction: IN)
    BoardMembers: [BoardMembers!]! @relationship(type: "IS_BOARD_MEMBER", direction: IN)
    SitePersonnel: [SitePersonnel!]! @relationship(type: "IS_SITE_PERSONNEL", direction: IN)
}

    
`;
