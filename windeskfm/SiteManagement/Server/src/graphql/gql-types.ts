
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export enum ManagementTypeEnum {
    TOKI = "TOKI",
    EMLAK_KONUT = "EMLAK_KONUT",
    OZEL_SITE = "OZEL_SITE",
    BOGAZICI_DEVIR = "BOGAZICI_DEVIR",
    LOCAL_ADMINISTRATION = "LOCAL_ADMINISTRATION",
    MINISTRY_OF_ENVIRONMENT = "MINISTRY_OF_ENVIRONMENT",
    EMLAK_PLANLAMA = "EMLAK_PLANLAMA",
    AFAD = "AFAD"
}

export enum ManagementRegionEnum {
    MEDITERRANEAN = "MEDITERRANEAN",
    EASTERN_ANATOLIA = "EASTERN_ANATOLIA",
    AEGEAN = "AEGEAN",
    SOUTHEASTERN_ANATOLIA = "SOUTHEASTERN_ANATOLIA",
    CENTRAL_ANATOLIA = "CENTRAL_ANATOLIA",
    BLACK_SEA = "BLACK_SEA",
    MARMARA = "MARMARA"
}

export enum HeatingMethodEnum {
    NATURAL_GAS = "NATURAL_GAS",
    COAL_HEATING = "COAL_HEATING",
    INDIVIDUAL_COMBI_BOILER = "INDIVIDUAL_COMBI_BOILER"
}

export interface CreateAnnouncementInput {
    type?: Nullable<string>;
    title?: Nullable<string>;
    content?: Nullable<string>;
    link?: Nullable<string>;
    document?: Nullable<Nullable<DocumentInput>[]>;
    siteUids?: Nullable<Nullable<string>[]>;
}

export interface DocumentInput {
    name?: Nullable<string>;
    url?: Nullable<string>;
}

export interface CreateBudgetInput {
    type?: Nullable<string>;
    name?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    document?: Nullable<Nullable<DocumentInput>[]>;
    SiteUid?: Nullable<string>;
    buildingUid?: Nullable<string>;
    accrualType?: Nullable<string>;
    coalBurningStartDate?: Nullable<LocalDateTime>;
    coalBurningEndDate?: Nullable<LocalDateTime>;
    excludedResidentialGroups?: Nullable<Nullable<string>[]>;
    revolvingBudget?: Nullable<boolean>;
    totalBreakdownRepairCost?: Nullable<number>;
    status?: Nullable<string>;
}

export interface CreateBudgetTreeInput {
    name?: Nullable<string>;
    autoCode?: Nullable<string>;
}

export interface CreateCompanyInput {
    VKN_TCKN?: Nullable<string>;
    commercialTitle?: Nullable<string>;
    businessAddress?: Nullable<string>;
    taxOffice?: Nullable<string>;
    mersisNumber?: Nullable<string>;
    chamberRegistrationNumber?: Nullable<string>;
    tradeRegistryNumber?: Nullable<string>;
    companyType?: Nullable<string>;
    phone?: Nullable<string>;
    email?: Nullable<string>;
    document?: Nullable<Nullable<DocumentInput>[]>;
}

export interface CreateDebtInput {
    amount?: Nullable<number>;
    dueDate?: Nullable<LocalDateTime>;
    term?: Nullable<string>;
    spaceUid?: Nullable<string>;
}

export interface AccrualInput {
    operationMethod?: Nullable<string>;
    totalAmount?: Nullable<number>;
    siteUid?: Nullable<string>;
    dueDate?: Nullable<LocalDateTime>;
    budgetUid?: Nullable<string>;
}

export interface AccrualPDFInput {
    data?: Nullable<Nullable<AccrualInput>[]>;
}

export interface CreateExpenseInput {
    mainCategory?: Nullable<string>;
    category?: Nullable<string>;
    totalCost?: Nullable<number>;
    amount?: Nullable<number>;
    unitPrice?: Nullable<number>;
    dueDate?: Nullable<LocalDateTime>;
    priceIncreaseRate?: Nullable<number>;
    commonAreaTotalPower?: Nullable<number>;
    dailyPowerConsumption?: Nullable<number>;
    description?: Nullable<string>;
    numberOfCaretakerApartments?: Nullable<number>;
    vacantCaretakerApartments?: Nullable<number>;
    vacantCaretakerApartmentConsumptionPercentage?: Nullable<number>;
    monthsForFuelUsage?: Nullable<Nullable<string>[]>;
    estimatedFuelCost?: Nullable<number>;
    scheduledDay?: Nullable<number>;
    totalLandscapeArea?: Nullable<number>;
    estimatedFuelConsumption?: Nullable<number>;
    numberofApartments?: Nullable<number>;
    pestControlAndLandscapingMaintenance?: Nullable<number>;
    waterRequirementforLandscapeArea?: Nullable<number>;
    calculationRate?: Nullable<number>;
    numberofBlocks?: Nullable<number>;
    estimatedWaterConsumptionLimit?: Nullable<number>;
    costType?: Nullable<string>;
    amountIncludingVAT?: Nullable<number>;
    budgetSubUid?: Nullable<string>;
    budgetUid?: Nullable<string>;
    usageLimit?: Nullable<number>;
}

export interface GetLimeSurveyInput {
    code?: Nullable<string>;
}

export interface GetLimeSurveyUrlInput {
    surveyId?: Nullable<number>;
}

export interface GetLimeSurveyAnswersAsExcelInput {
    surveyId?: Nullable<number>;
}

export interface GetLimeSurveysDetailInput {
    surveyId?: Nullable<number>;
}

export interface CreateLimeSurveyInput {
    gsid?: Nullable<string>;
    sid?: Nullable<string>;
    active?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    expires?: Nullable<LocalDateTime>;
    surveyls_title?: Nullable<string>;
    url?: Nullable<string>;
    Site?: Nullable<Nullable<SiteInput>[]>;
}

export interface SiteInput {
    name?: Nullable<string>;
    referenceUid?: Nullable<string>;
}

export interface CreatePeriodInput {
    endDate?: Nullable<string>;
    periodType?: Nullable<string>;
    startDate?: Nullable<string>;
    spaceKey?: Nullable<string>;
}

export interface CreatePersonInput {
    TCKN?: Nullable<string>;
    personType?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    phone?: Nullable<string>;
    email?: Nullable<string>;
    residentialAddress?: Nullable<string>;
    notificationAddress?: Nullable<string>;
    province?: Nullable<string>;
    district?: Nullable<string>;
    gender?: Nullable<string>;
    placeOfBirth?: Nullable<string>;
    dateOfBirth?: Nullable<LocalDateTime>;
    bloodType?: Nullable<string>;
    IBAN?: Nullable<string>;
    education?: Nullable<string>;
    profession?: Nullable<string>;
    passportNo?: Nullable<string>;
    emergencyContactFirstName?: Nullable<string>;
    emergencyContactLastName?: Nullable<string>;
    emergencyContactRelation?: Nullable<string>;
    emergencyContactProfession?: Nullable<string>;
    emergencyContactPhone?: Nullable<string>;
    periodUid?: Nullable<string>;
}

export interface CreateSiteInput {
    name?: Nullable<string>;
    referenceId?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
}

export interface IMutation {
    createAnnouncement(input?: Nullable<CreateAnnouncementInput>): Nullable<CreateAnnouncementResponse> | Promise<Nullable<CreateAnnouncementResponse>>;
    createBudget(input?: Nullable<CreateBudgetInput>): Nullable<CreateBudgetResponse> | Promise<Nullable<CreateBudgetResponse>>;
    createBudgetTreeForM2(input?: Nullable<CreateBudgetTreeInput>): Nullable<CreateBudgetTreeResponse> | Promise<Nullable<CreateBudgetTreeResponse>>;
    createBudgetTreeForEqual(input?: Nullable<CreateBudgetTreeInput>): Nullable<CreateBudgetTreeResponse> | Promise<Nullable<CreateBudgetTreeResponse>>;
    createCompany(input?: Nullable<CreateCompanyInput>): Nullable<CreateCompanyResponse> | Promise<Nullable<CreateCompanyResponse>>;
    createDebt(input?: Nullable<CreateDebtInput>): Nullable<CreateDebtResponse> | Promise<Nullable<CreateDebtResponse>>;
    generateAccrual(input?: Nullable<AccrualInput>): Nullable<AccrualResponse> | Promise<Nullable<AccrualResponse>>;
    generateAccrualPDF(input?: Nullable<AccrualPDFInput>): Nullable<AccrualResponse> | Promise<Nullable<AccrualResponse>>;
    createDocumentWithUpload(input?: Nullable<number>): Nullable<number> | Promise<Nullable<number>>;
    createExpense(input?: Nullable<CreateExpenseInput>): Nullable<CreateExpenseResponse> | Promise<Nullable<CreateExpenseResponse>>;
    getLimeSurveys(): Nullable<GetLimeSurveyResponse> | Promise<Nullable<GetLimeSurveyResponse>>;
    getLimeSurveyUrl(input?: Nullable<GetLimeSurveyUrlInput>): Nullable<GetLimeSurveyURLResponse> | Promise<Nullable<GetLimeSurveyURLResponse>>;
    getLimeSurveyAnswersAsExcel(input?: Nullable<GetLimeSurveyAnswersAsExcelInput>): Nullable<GetLimeSurveyAnswersAsExcelResponse> | Promise<Nullable<GetLimeSurveyAnswersAsExcelResponse>>;
    getLimeSurveysDetail(input?: Nullable<GetLimeSurveysDetailInput>): Nullable<GetLimeSurveysDetailResponse> | Promise<Nullable<GetLimeSurveysDetailResponse>>;
    createLimeSurvey(input?: Nullable<CreateLimeSurveyInput>): Nullable<CreateLimeSurveyResponse> | Promise<Nullable<CreateLimeSurveyResponse>>;
    createPeriod(input?: Nullable<CreatePeriodInput>): Nullable<CreatePeriodResponse> | Promise<Nullable<CreatePeriodResponse>>;
    createPerson(input?: Nullable<CreatePersonInput>): Nullable<CreatePersonResponse> | Promise<Nullable<CreatePersonResponse>>;
    createSite(input?: Nullable<CreateSiteInput>): Nullable<CreateSiteResponse> | Promise<Nullable<CreateSiteResponse>>;
}

export interface CreateAnnouncementResponse {
    data?: Nullable<CreateAnnouncementInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
}

export interface CreateAnnouncementInputResponse {
    type?: Nullable<string>;
    title?: Nullable<string>;
    content?: Nullable<string>;
    link?: Nullable<string>;
}

export interface CreateBudgetResponse {
    data?: Nullable<CreateBudgetInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface CreateBudgetInputResponse {
    type?: Nullable<string>;
    name?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    document?: Nullable<Nullable<Document>[]>;
    SiteUid?: Nullable<string>;
    Uid?: Nullable<string>;
    buildingUid?: Nullable<string>;
    accrualType?: Nullable<string>;
    coalBurningStartDate?: Nullable<LocalDateTime>;
    coalBurningEndDate?: Nullable<LocalDateTime>;
    excludedResidentialGroups?: Nullable<Nullable<string>[]>;
    revolvingBudget?: Nullable<boolean>;
    totalBreakdownRepairCost?: Nullable<number>;
    status?: Nullable<string>;
}

export interface Document {
    url?: Nullable<string>;
    name?: Nullable<string>;
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    description?: Nullable<string>;
    type?: Nullable<string>;
    fileName?: Nullable<string>;
    uploadedBy?: Nullable<string>;
    Site?: Nullable<Site>;
    Budget?: Nullable<Nullable<Budget>[]>;
    AccrualBudget?: Nullable<Nullable<Budget>[]>;
    SiteSubscription?: Nullable<SiteSubscription>;
    Announcement?: Nullable<Nullable<Announcement>[]>;
    Company?: Nullable<Nullable<Company>[]>;
}

export interface CreateBudgetTreeResponse {
    data?: Nullable<CreateBudgetTreeInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface CreateBudgetTreeInputResponse {
    name?: Nullable<string>;
    autoCode?: Nullable<string>;
}

export interface IQuery {
    dummy(): Nullable<string> | Promise<Nullable<string>>;
}

export interface CreateCompanyResponse {
    data?: Nullable<CreateCompanyInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
}

export interface CreateCompanyInputResponse {
    VKN_TCKN?: Nullable<string>;
    commercialTitle?: Nullable<string>;
    businessAddress?: Nullable<string>;
    taxOffice?: Nullable<string>;
    mersisNumber?: Nullable<string>;
    chamberRegistrationNumber?: Nullable<string>;
    tradeRegistryNumber?: Nullable<string>;
    companyType?: Nullable<string>;
    phone?: Nullable<string>;
    email?: Nullable<string>;
}

export interface CreateDebtResponse {
    data?: Nullable<CreateDebtInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface CreateDebtInputResponse {
    amount?: Nullable<number>;
    spaceUid?: Nullable<string>;
    dueDate?: Nullable<LocalDateTime>;
    term?: Nullable<string>;
}

export interface AccrualResponse {
    message?: Nullable<string>;
}

export interface CreateExpenseResponse {
    data?: Nullable<CreateExpenseInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface CreateExpenseInputResponse {
    mainCategory?: Nullable<string>;
    category?: Nullable<string>;
    budgetSubUid?: Nullable<string>;
    totalCost?: Nullable<number>;
    amount?: Nullable<number>;
    unitPrice?: Nullable<number>;
    dueDate?: Nullable<LocalDateTime>;
    priceIncreaseRate?: Nullable<number>;
    commonAreaTotalPower?: Nullable<number>;
    dailyPowerConsumption?: Nullable<number>;
    description?: Nullable<string>;
    numberOfCaretakerApartments?: Nullable<number>;
    usageLimit?: Nullable<number>;
    vacantCaretakerApartments?: Nullable<number>;
    vacantCaretakerApartmentConsumptionPercentage?: Nullable<number>;
    monthsForFuelUsage?: Nullable<Nullable<string>[]>;
    estimatedFuelCost?: Nullable<number>;
    scheduledDay?: Nullable<number>;
    totalLandscapeArea?: Nullable<number>;
    estimatedFuelConsumption?: Nullable<number>;
    numberofApartments?: Nullable<number>;
    pestControlAndLandscapingMaintenance?: Nullable<number>;
    waterRequirementforLandscapeArea?: Nullable<number>;
    calculationRate?: Nullable<number>;
    numberofBlocks?: Nullable<number>;
    estimatedWaterConsumptionLimit?: Nullable<number>;
    costType?: Nullable<string>;
    amountIncludingVAT?: Nullable<number>;
}

export interface JWT {
    roles?: Nullable<Nullable<string>[]>;
}

export interface Site {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    name?: Nullable<string>;
    managementTitle?: Nullable<string>;
    taxOffice?: Nullable<string>;
    taxNumber?: Nullable<string>;
    ownerShipStartDate?: Nullable<string>;
    transferDate?: Nullable<string>;
    country?: Nullable<string>;
    city?: Nullable<string>;
    cityCode?: Nullable<string>;
    district?: Nullable<string>;
    districtCode?: Nullable<string>;
    neighborhood?: Nullable<string>;
    avenue?: Nullable<string>;
    street?: Nullable<string>;
    postalCode?: Nullable<string>;
    doorNumber?: Nullable<string>;
    emails?: Nullable<Nullable<string>[]>;
    phoneNumbers?: Nullable<Nullable<string>[]>;
    contractorCompany?: Nullable<string>;
    siteBankNumber?: Nullable<number>;
    Address?: Nullable<Nullable<Address>[]>;
    BankAccount?: Nullable<Nullable<BankAccount>[]>;
    workSpace?: Nullable<Nullable<VirtualWorkSpace>[]>;
    space?: Nullable<Nullable<VirtualSpace>[]>;
    SiteSubscription?: Nullable<Nullable<SiteSubscription>[]>;
    FinanceSetting?: Nullable<Nullable<FinanceSetting>[]>;
    HumanResourcesSetting?: Nullable<Nullable<HumanResourcesSetting>[]>;
    Transaction?: Nullable<Nullable<Transaction>[]>;
    SiteBusinessInformation?: Nullable<Nullable<SiteBusinessInformation>[]>;
    Document?: Nullable<Nullable<Document>[]>;
    SigningAuthorities?: Nullable<SigningAuthorities>;
    CentralPersonnelAuthorities?: Nullable<CentralPersonnelAuthorities>;
    BoardMembers?: Nullable<BoardMembers>;
    SitePersonnel?: Nullable<SitePersonnel>;
    BudgetTree?: Nullable<Nullable<BudgetTree>[]>;
    Budget?: Nullable<Nullable<Budget>[]>;
    Announcement?: Nullable<Nullable<Announcement>[]>;
    LimeSurvey?: Nullable<Nullable<LimeSurvey>[]>;
}

export interface Address {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    country?: Nullable<string>;
    city?: Nullable<string>;
    district?: Nullable<string>;
    neighborhood?: Nullable<string>;
    avenue?: Nullable<string>;
    street?: Nullable<string>;
    postalCode?: Nullable<string>;
    doorNumber?: Nullable<string>;
    adaParsel?: Nullable<Nullable<string>[]>;
    Site?: Nullable<Nullable<Site>[]>;
}

export interface BankAccount {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    accountName?: Nullable<string>;
    accountNumber?: Nullable<string>;
    iban?: Nullable<string>;
    bankName?: Nullable<string>;
    branchCity?: Nullable<string>;
    branchName?: Nullable<string>;
    branchCode?: Nullable<string>;
    openingDate?: Nullable<string>;
    closingDate?: Nullable<string>;
    faxAddress?: Nullable<string>;
    posType?: Nullable<string>;
    transactionFee?: Nullable<string>;
    blockedDays?: Nullable<string>;
    merchantNumber?: Nullable<string>;
    BankAccountType?: Nullable<Nullable<BankAccountType>[]>;
    Site?: Nullable<Nullable<Site>[]>;
    Company?: Nullable<Nullable<Company>[]>;
}

export interface BankAccountType {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    BankAccount?: Nullable<Nullable<BankAccount>[]>;
}

export interface SubscriptionFile {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    fileName?: Nullable<string>;
    fileSize?: Nullable<number>;
    fileType?: Nullable<string>;
    fileUrl?: Nullable<string>;
    uploadDate?: Nullable<LocalDateTime>;
    SiteSubscription?: Nullable<SiteSubscription>;
}

export interface SiteSubscription {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    type?: Nullable<string>;
    institution?: Nullable<string>;
    subscriptionOwner?: Nullable<string>;
    block?: Nullable<string>;
    description?: Nullable<string>;
    operationNumber?: Nullable<string>;
    customerNumber?: Nullable<string>;
    contractNumber?: Nullable<string>;
    installationNumber?: Nullable<string>;
    invoiceNumber?: Nullable<string>;
    subscriberNumber?: Nullable<string>;
    subscriptionStartDate?: Nullable<LocalDateTime>;
    subscriptionEndDate?: Nullable<LocalDateTime>;
    automaticPaymentBankAccount?: Nullable<string>;
    files?: Nullable<Nullable<SubscriptionFile>[]>;
    VirtualBuilding?: Nullable<VirtualBuilding>;
    Site?: Nullable<Nullable<Site>[]>;
    Document?: Nullable<Nullable<Document>[]>;
}

export interface VirtualBuilding {
    referenceId?: Nullable<string>;
    SiteSubscription?: Nullable<Nullable<SiteSubscription>[]>;
}

export interface VirtualSpace {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    code?: Nullable<string>;
    name?: Nullable<string>;
    description?: Nullable<string>;
    key?: Nullable<string>;
    category?: Nullable<string>;
    netArea?: Nullable<number>;
    architecturalCode?: Nullable<string>;
    architecturalName?: Nullable<string>;
    referenceId?: Nullable<string>;
    Site?: Nullable<Site>;
    Period?: Nullable<Nullable<Period>[]>;
    Debt?: Nullable<Nullable<Debt>[]>;
}

export interface VirtualWorkSpace {
    uid?: Nullable<string>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    referenceId?: Nullable<string>;
    Site?: Nullable<Site>;
}

export interface FinanceSetting {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    contractStartDate?: Nullable<string>;
    contractEndDate?: Nullable<string>;
    onlineTaxUserName?: Nullable<string>;
    onlineTaxPassword?: Nullable<string>;
    withholdingTaxStatus?: Nullable<string>;
    eyLogoServiceCustomerCode?: Nullable<string>;
    eyLogoDebtCustomerCode?: Nullable<string>;
    cizgiSiteId?: Nullable<string>;
    Site?: Nullable<Nullable<Site>[]>;
}

export interface HumanResourcesSetting {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    sgkUserName?: Nullable<string>;
    sgkPassword?: Nullable<string>;
    ssgmRegistrationNo?: Nullable<string>;
    bordroPlusCompanyCode?: Nullable<string>;
    Site?: Nullable<Nullable<Site>[]>;
}

export interface Transaction {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    advanceClosingDuration?: Nullable<number>;
    transferDate?: Nullable<string>;
    logoId?: Nullable<string>;
    sitePersonnelTransactionLimit?: Nullable<number>;
    siteBankNumber?: Nullable<string>;
    cashRegister?: Nullable<boolean>;
    paymentManagement?: Nullable<boolean>;
    dailyBankDebtData?: Nullable<boolean>;
    expenseApprovalProcess?: Nullable<boolean>;
    defaultSalaryBankAccount?: Nullable<BankAccount>;
    paymentBankAccount?: Nullable<BankAccount>;
    Site?: Nullable<Site>;
}

export interface SiteBusinessInformation {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    managementType?: Nullable<ManagementTypeEnum>;
    managementRegion?: Nullable<ManagementRegionEnum>;
    heatingMethod?: Nullable<HeatingMethodEnum>;
    managerId?: Nullable<string>;
    responsiblePersonnelId?: Nullable<string>;
    meterReadingCompany?: Nullable<string>;
    securityCompany?: Nullable<string>;
    elevatorMaintenanceCompany?: Nullable<string>;
    legalOffice?: Nullable<string>;
    besCompany?: Nullable<string>;
    responsiblePersonnel?: Nullable<string>;
    siteManager?: Nullable<string>;
    firstKeyDeliveryDate?: Nullable<LocalDateTime>;
    landscapeArea?: Nullable<number>;
    Site?: Nullable<Site>;
    VirtualEmployeeManager?: Nullable<Nullable<VirtualEmployeeUser>[]>;
    VirtualEmployeeResponsible?: Nullable<Nullable<VirtualEmployeeUser>[]>;
}

export interface SigningAuthorities {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    authorities?: Nullable<Nullable<string>[]>;
    VirtualEmployeeUsers?: Nullable<Nullable<VirtualEmployeeUser>[]>;
    Site?: Nullable<Site>;
}

export interface CentralPersonnelAuthorities {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    VirtualEmployeeUsers?: Nullable<Nullable<VirtualEmployeeUser>[]>;
    Site?: Nullable<Site>;
}

export interface BoardMembers {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    VirtualEmployeeUsers?: Nullable<Nullable<VirtualEmployeeUser>[]>;
    Site?: Nullable<Site>;
}

export interface SitePersonnel {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    VirtualEmployeeUsers?: Nullable<Nullable<VirtualEmployeeUser>[]>;
    Site?: Nullable<Site>;
}

export interface VirtualEmployeeUser {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    referenceId?: Nullable<string>;
    name?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    email?: Nullable<string>;
    tag?: Nullable<string>;
    phone?: Nullable<string>;
    SigningAuthorities?: Nullable<Nullable<SigningAuthorities>[]>;
    CentralPersonnelAuthorities?: Nullable<Nullable<CentralPersonnelAuthorities>[]>;
    BoardMembers?: Nullable<Nullable<BoardMembers>[]>;
    SitePersonnel?: Nullable<Nullable<SitePersonnel>[]>;
}

export interface Period {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    name?: Nullable<string>;
    subNo?: Nullable<string>;
    periodType?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    space?: Nullable<VirtualSpace>;
    Person?: Nullable<Nullable<Person>[]>;
    Debt?: Nullable<Nullable<Debt>[]>;
}

export interface Person {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    TCKN?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    phone?: Nullable<string>;
    email?: Nullable<string>;
    personType?: Nullable<string>;
    emergencyContactFirstName?: Nullable<string>;
    emergencyContactLastName?: Nullable<string>;
    emergencyContactRelation?: Nullable<string>;
    emergencyContactProfession?: Nullable<string>;
    emergencyContactPhone?: Nullable<string>;
    residentialAddress?: Nullable<string>;
    notificationAddress?: Nullable<string>;
    province?: Nullable<string>;
    district?: Nullable<string>;
    gender?: Nullable<string>;
    placeOfBirth?: Nullable<string>;
    dateOfBirth?: Nullable<LocalDateTime>;
    bloodType?: Nullable<string>;
    IBAN?: Nullable<string>;
    education?: Nullable<string>;
    profession?: Nullable<string>;
    passportNo?: Nullable<string>;
    period?: Nullable<Period>;
    user?: Nullable<VirtualUser>;
}

export interface VirtualUser {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    userUid?: Nullable<string>;
    userReferenceId?: Nullable<string>;
    TCKN?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    phone?: Nullable<string>;
    email?: Nullable<string>;
    person?: Nullable<Person>;
}

export interface Debt {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    amount?: Nullable<number>;
    dueDate?: Nullable<LocalDateTime>;
    term?: Nullable<string>;
    Space?: Nullable<Nullable<VirtualSpace>[]>;
    Period?: Nullable<Nullable<Period>[]>;
}

export interface BudgetTree {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    name?: Nullable<string>;
    autoCode?: Nullable<string>;
    typeNo?: Nullable<string>;
    typeName?: Nullable<string>;
    Site?: Nullable<Site>;
    BudgetMain?: Nullable<Nullable<BudgetMain>[]>;
}

export interface BudgetMain {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    name?: Nullable<string>;
    autoCode?: Nullable<string>;
    category?: Nullable<string>;
    BudgetSub?: Nullable<Nullable<BudgetSub>[]>;
    BudgetTree?: Nullable<Nullable<BudgetTree>[]>;
}

export interface BudgetSub {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    name?: Nullable<string>;
    autoCode?: Nullable<string>;
    formCode?: Nullable<string>;
    category?: Nullable<string>;
    BudgetMain?: Nullable<Nullable<BudgetMain>[]>;
}

export interface Budget {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    type?: Nullable<string>;
    name?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    endDate?: Nullable<LocalDateTime>;
    Document?: Nullable<Nullable<Document>[]>;
    AccrualDocument?: Nullable<Nullable<Document>[]>;
    buildingUid?: Nullable<string>;
    accrualType?: Nullable<string>;
    coalBurningStartDate?: Nullable<LocalDateTime>;
    coalBurningEndDate?: Nullable<LocalDateTime>;
    excludedResidentialGroups?: Nullable<Nullable<string>[]>;
    Site?: Nullable<Nullable<Site>[]>;
    Expense?: Nullable<Nullable<Expense>[]>;
    revolvingBudget?: Nullable<boolean>;
    totalBreakdownRepairCost?: Nullable<number>;
    status?: Nullable<string>;
}

export interface LimeSurvey {
    gsid?: Nullable<string>;
    sid?: Nullable<string>;
    active?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    expires?: Nullable<LocalDateTime>;
    surveyls_title?: Nullable<string>;
    url?: Nullable<string>;
    Site?: Nullable<Nullable<Site>[]>;
}

export interface Expense {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    mainCategory?: Nullable<string>;
    category?: Nullable<string>;
    budgetSubUid?: Nullable<string>;
    totalCost?: Nullable<number>;
    amount?: Nullable<number>;
    unitPrice?: Nullable<number>;
    dueDate?: Nullable<LocalDateTime>;
    priceIncreaseRate?: Nullable<number>;
    commonAreaTotalPower?: Nullable<number>;
    dailyPowerConsumption?: Nullable<number>;
    description?: Nullable<string>;
    numberOfCaretakerApartments?: Nullable<number>;
    vacantCaretakerApartments?: Nullable<number>;
    vacantCaretakerApartmentConsumptionPercentage?: Nullable<number>;
    monthsForFuelUsage?: Nullable<Nullable<string>[]>;
    estimatedFuelCost?: Nullable<number>;
    scheduledDay?: Nullable<number>;
    totalLandscapeArea?: Nullable<number>;
    estimatedFuelConsumption?: Nullable<number>;
    numberofApartments?: Nullable<number>;
    pestControlAndLandscapingMaintenance?: Nullable<number>;
    waterRequirementforLandscapeArea?: Nullable<number>;
    calculationRate?: Nullable<number>;
    numberofBlocks?: Nullable<number>;
    estimatedWaterConsumptionLimit?: Nullable<number>;
    costType?: Nullable<string>;
    amountIncludingVAT?: Nullable<number>;
    usageLimit?: Nullable<number>;
    Budget?: Nullable<Nullable<Budget>[]>;
}

export interface Announcement {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    type?: Nullable<string>;
    title?: Nullable<string>;
    content?: Nullable<string>;
    link?: Nullable<string>;
    Document?: Nullable<Nullable<Document>[]>;
    Site?: Nullable<Nullable<Site>[]>;
}

export interface Company {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    VKN_TCKN?: Nullable<string>;
    commercialTitle?: Nullable<string>;
    businessAddress?: Nullable<string>;
    taxOffice?: Nullable<string>;
    mersisNumber?: Nullable<string>;
    chamberRegistrationNumber?: Nullable<string>;
    tradeRegistryNumber?: Nullable<string>;
    companyType?: Nullable<string>;
    phone?: Nullable<string>;
    email?: Nullable<string>;
    Document?: Nullable<Nullable<Document>[]>;
    BankAccount?: Nullable<Nullable<BankAccount>[]>;
    CompanyContactPerson?: Nullable<Nullable<CompanyContactPerson>[]>;
}

export interface CompanyContactPerson {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    jobTitle?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    email?: Nullable<string>;
    phone?: Nullable<string>;
    Company?: Nullable<Nullable<Company>[]>;
}

export interface Equation {
    uid?: Nullable<string>;
    isDeleted?: Nullable<boolean>;
    createdAt?: Nullable<LocalDateTime>;
    updatedAt?: Nullable<LocalDateTime>;
    trId?: Nullable<string>;
    realm?: Nullable<string>;
    name?: Nullable<string>;
    equation?: Nullable<string>;
    isCanceled?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    minMaxMap?: Nullable<string>;
    tanent?: Nullable<string>;
    formulaType?: Nullable<string>;
}

export interface GetLimeSurveyResponse {
    data?: Nullable<GetLimeSurveyInputResponse>;
}

export interface GetLimeSurveyInputResponse {
    surveys?: Nullable<Nullable<JSON>[]>;
}

export interface GetLimeSurveysDetailResponse {
    surveys?: Nullable<Nullable<JSON>[]>;
}

export interface GetLimeSurveyURLResponse {
    data?: Nullable<GetLimeSurveyURLInputResponse>;
}

export interface GetLimeSurveyURLInputResponse {
    url?: Nullable<string>;
}

export interface GetLimeSurveyAnswersAsExcelResponse {
    data?: Nullable<GetLimeSurveyAnswersAsExcelInputResponse>;
}

export interface GetLimeSurveyAnswersAsExcelInputResponse {
    excelBase64?: Nullable<string>;
}

export interface CreateLimeSurveyResponse {
    gsid?: Nullable<string>;
    sid?: Nullable<string>;
    active?: Nullable<string>;
    startDate?: Nullable<LocalDateTime>;
    expires?: Nullable<LocalDateTime>;
    surveyls_title?: Nullable<string>;
    url?: Nullable<string>;
    Site?: Nullable<Nullable<SiteResponse>[]>;
}

export interface SiteResponse {
    name?: Nullable<string>;
    referenceUid?: Nullable<string>;
}

export interface CreatePeriodResponse {
    data?: Nullable<CreatePeriodInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface CreatePeriodInputResponse {
    isDeleted?: Nullable<boolean>;
    name?: Nullable<string>;
    subNo?: Nullable<string>;
    periodType?: Nullable<string>;
    startDate?: Nullable<string>;
    endDate?: Nullable<string>;
    spaceKey?: Nullable<string>;
}

export interface CreatePersonResponse {
    data?: Nullable<CreatePersonInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface CreatePersonInputResponse {
    TCKN?: Nullable<string>;
    personType?: Nullable<string>;
    firstName?: Nullable<string>;
    lastName?: Nullable<string>;
    phone?: Nullable<string>;
    email?: Nullable<string>;
    residentialAddress?: Nullable<string>;
    notificationAddress?: Nullable<string>;
    province?: Nullable<string>;
    district?: Nullable<string>;
    gender?: Nullable<string>;
    placeOfBirth?: Nullable<string>;
    dateOfBirth?: Nullable<LocalDateTime>;
    bloodType?: Nullable<string>;
    IBAN?: Nullable<string>;
    education?: Nullable<string>;
    profession?: Nullable<string>;
    passportNo?: Nullable<string>;
    emergencyContactFirstName?: Nullable<string>;
    emergencyContactLastName?: Nullable<string>;
    emergencyContactRelation?: Nullable<string>;
    emergencyContactProfession?: Nullable<string>;
    emergencyContactPhone?: Nullable<string>;
    periodUid?: Nullable<string>;
}

export interface CreateSiteResponse {
    data?: Nullable<CreateSiteInputResponse>;
    success?: Nullable<boolean>;
    message?: Nullable<string>;
    statusCode?: Nullable<number>;
}

export interface CreateSiteInputResponse {
    name?: Nullable<string>;
    siteBankNumber?: Nullable<string>;
}

export type LocalDateTime = any;
export type DateTime = any;
export type JSON = any;
type Nullable<T> = T | null;
