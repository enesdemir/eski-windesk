export const SapModuleSchema = `#graphql

type ObjectAddressProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type CosettleParamProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type RentalObjectProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type ExtensionOutProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type MeasurementProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type OptionRateProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type OccupancyProperties @relationshipProperties { 
  isDeleted: Boolean!
}
 type    StatusProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type TermOrgAssigmentProperties @relationshipProperties { 
  isDeleted: Boolean!
}
 type TermPaymentProperties @relationshipProperties { 
  isDeleted: Boolean!
}
 type TermRhythmProperties @relationshipProperties { 
  isDeleted: Boolean!
}
 type TermVacancyProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type FloorMahalProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type TransactionProperties @relationshipProperties { 
  isDeleted: Boolean!
}

type ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean!
}


type COSETTLEPARAMTYPE @node( labels: ["COSETTLEPARAM"]) {
    uid: ID @id

    key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  OBJECT_TYPE: String
    OBJECT_ID: String
    SETTLEMENT_PROFILE: String
    STRATEGY_SEQUENCE: String
    ALLOCATION_STRUCTURE: String
    SETTLEMENT_COST_ELEMENT: String
    SOURCE_STRUCTURE: String
    ASVAL_DATE: String
    PA_TRANSFER_STRUCTURE: String
    ENTERED_BY: String
    CREATED_ON: String
    LAST_CHANGED_BY: String
    CHANGED_ON: String
    INCORRECT_UPDATE: String
    YEAR_LAST_USED: String
    PERIOD_LAST_USED: String
    TIME_CREATED: Float
    SETTLEMENT_RULE_TEXT: String
}
type RENTALOBJECTTYPE  @node( labels: ["RENTALOBJECT"]) {
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  COMP_CODE: String
    BUSINESS_ENTITY: String
    RENTAL_OBJECT: String #SAP Code (Baştaki 0'ları silebilirsiniz) 
    RENTAL_OBJECT_TYPE: String
    USAGE_TYPE: String #İhtiyaç olursa Liste olarak verebiliriz
    POOL_SPACE: String
    IDENT_OBJECT_TYPE: String
    IDENT_KEY: String
    CREATION_USER: String
    CREATION_DATE: String
    CREATION_TIME: String
    LASTCHANGE_USER: String
    LASTCHANGE_DATE: String
    LASTCHANGE_TIME: String
    RENTAL_OBJECT_TEXT: String  #AVM TVF K2 261 //Mahal Display Name
    PROPERTY: String
    BUILDING: String
    RENTAL_UNIT_OLD_SYSTEM: String  #TVF-K2K3-1K-04 //Eski Mahal Kodu(Dokümanda geçen)
    INITIAL_USAGE_DATE: String
    SUBSEQUENT_RENTAL_DATE: String
    RESERVED_FROM: String
    RESERVED_TO: String
    BUILDING_PART: String
    REPR_LIST_OF_RENTS: String
    FIXTURES_FITTINGS_CATEGORY: String
    LOCATION_CLASS: String
    INCR_OR_REDUCT_TO_REP_RENT: Float
    BASE_VAL_FOR_GROUPING_IN_RLR: String
    PERC_VAL_FOR_GROUPING_IN_RLR: Float
    PERCENTAGE_RATE_INCREASE: Float
    RSN_FOR_VARIANCE_IN_PERC_INC: String
    PARKING_SPACE_NO: String
    IS_SEPARATE_OWNERSHIP: String
    FLOOR: String #Kat ID
    FLOOR_TEXT: String  #1. ARA KAT //Kat Display Name
    LOCATION_ON_FLOOR: String
    TOP_FLOOR: String
    MODERNIZATION_DATE: String
    IS_COMMON_USAGE_POSSIBLE: String
    FIRST_POSTING_DATE: String
    AUTHORIZATION_GROUP: String
    HAS_CURR_OCC_PRINC: String
    BUILDING_AGE_CATEGORY: String
    SIZE_CLASS: String
    REPR_LIST_OF_RENTS_LABEL: String
    OBJECT_VALID_FROM: String #2024-07-31 //Başlangıç Tarihi
    OBJECT_VALID_TO: String #2046-10-25 //Bitiş Tarihi
    REAL_VALID_FROM: String #2024-07-31 //Başlangıç Tarihi
    REAL_VALID_TO: String #2046-10-25 //Bitiş Tarihi
    RESPONSIBLE: String
    STAT_PROF: String
    CASH_FLOW_LOCKED_TO_DATE: String
    NOT_CONSIDER_RE_SEARCH: String
    NEIGHBORHOOD_01: String
    NEIGHBORHOOD_02: String
    NEIGHBORHOOD_03: String
    IS_COMMON_PROPERTY: String
    MANDATE_OBJECT_ID: String
    MANDATE_MNG_OBJECT_ID: String
    MANDATE_CR_OBJECT_ID: String
    USES_REPR_LIST_OF_RENTS: String
    CASH_FLOW_START_DATE: String #2024-07-31 //Başlangıç Tarihi
    POSTING_START_DATE: String #2024-07-31 //Başlangıç Tarihi
    OFFERED_OBJECT_ID: String
    OFFERED_OBJECT_EXT_ID: String
}

type MeasurementobjectType  @node( labels: ["Measurementobject"])
{
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  OBJECT_TYPE: String
    OBJECT_ID: String
    MEASUREMENT: String #A001, // Brüt m2'yi ifade ediyor. Listesi ayrıca yollanacak
    VALID_FROM: String #date
    VALID_TO: String #date
    VALUE_AVAIL: Float #Değeri
    UNIT: String  # örn M2 Ölçüm birimi
    UNIT_ISO: String
    VALUE_COMPL: Float #örn 186.79
    VALUE_SET_MANUALLY: String
    VALUE_IS_HIERARCHICAL: String
    TOTAL_MEASUREMENT: String
}


 type OccupancyobjectType @node( labels: ["Occupancyobject"])
{
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  OBJECT_TYPE: String
    OBJECT_ID: String
    OCCUPANCY_FROM: String #date
    OCCUPANCY_TO: String #date
    VACANCY_REASON: String
    IS_VACANT: String
    INFLUENCE_FOR_RENTAL: String
    INFLUENCE_FOR_RENEWAL: String
    TERM_NO: String
    OCCUPANCY_OBJECT_TYPE: String
    OCCUPANCY_OBJECT_ID: String
    RESERVING_OBJECT_TYPE: String
    RESERVING_OBJECT_ID: String
    NOTIFICATION_DATE: String #date
    LATEST_CONTRACT_END_DATE: String #date,
    CN_OFFER_ID: String
}
    
type OptionrateobjectType @node( labels: ["Optionrateobject"])
{
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  OBJECT_TYPE: String
    OBJECT_ID: String
    OPTION_METHOD: String
    OPTION_RATE: Float
    VALID_FROM: String #date,
    VALID_TO: String #date,
    OPTION_RATE_DELETE: String
}


type StatusobjectType @node( labels: ["Statusobject"])
{
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

 

    OBJECT_TYPE: String
    OBJECT_ID: String
    STAT_PROF: String
    STATUS_TEXT: String # YRTL, ONAY ..
    STATUS_DSCR: String # Yaratıldı, Onaylandı..
    LANGU: String #T..
    LANGU_ISO: String #TR..,
    INACTIVE: String
    IS_SYSTEM_STATUS: String #X
}
            
 type TermpaymentobjectType @node( labels: ["Termpaymentobject"])
{
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  OBJECT_TYPE: String
    OBJECT_ID: String
    TERM_NO: String
    TERM_TEXT: String #<Standart>,
    VALID_FROM: String #date,
    VALID_TO: String #date,
    PYMT_METH: String
    PMNT_BLOCK: String
    PMNTTRMS: String
    HOUSEBANKID: String
    BANKDETAILID: String
    NOTETOPAYEE: String
    DUNN_AREA: String
    DUNN_BLOCK: String
    ACC_DET_KEY: String
    TAX_TYPE: String
    TAX_GROUP: String
    IS_GROSS: String
    PARTNER: String
    COST_OBJECT_TYPE: String
    COST_OBJECT_ID: String
    HOUSEBANK_ACCOUNT: String
    PYMT_METH_CRMO: String
    DUNN_KEY: String
    TAXJURCODE: String
    CURRENCY_TRANSLATION_RULE: String
    ISPARTNERBLOCKED: String
    SEPA_MANDATE_ID: String
    SEPA_CREDITOR_ID: String
    TAX_COUNTRY: String
}
            

type TermorgassignmentobjectType @node( labels: ["Termorgassignmentobject"])
{
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  OBJECT_TYPE: String
    OBJECT_ID: String
    TERM_NO: String
    TERM_TEXT: String  #"<Standart>"
    VALID_FROM: String #date
    VALID_TO: String #date
    BUS_AREA: String
    PROFIT_CTR: String
    TAXJURCODE: String
    FUND: String
    FUNDS_CTR: String
    CMMT_ITEM: String
    FUNC_AREA: String
    GRANT_NBR: String
    MEASURE: String
    BUDGETPERIOD: String
}
type TermrhythmobjectType @node( labels: ["Termrhythmobject"])
{
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  OBJECT_TYPE: String
    OBJECT_ID: String
    TERM_NO: String
    TERM_TEXT: String #<Standart>
    VALID_FROM: String #date
    VALID_TO: String #date
    FREQUENCY: String
    FREQUENCY_UNIT: String
    STARTING_WEEK: String
    STARTING_MONTH: String
    CONDITION_AMOUNT_REF: String
    CONDITION_AMOUNT_DIFF: String
    PRO_RATA_METHOD: String
    PRO_RATA_METHOD_CALCULATION: String
    PAYMENT_FORM: String
    FREQUENCY_START: String #date
    DUE_DATE_CORR_RULE: String
    DUE_DATE_CORR_DAY: Float
    DUE_DATE_CORR_MONTH: Float
    DUE_DATE_CORR_YEAR: Float
    DUE_DATE_CORR_CAL: Float
    DUE_DATE_CORR_UNIT: String
    FACTORY_CALENDAR: String
    DUE_DATE_MOVE_BEGIN:String # X
    DUE_DATE_MOVE_END:String # X
    FIXED_PERIOD: String
}
            
type TermvacancyobjectType  @node( labels: ["Termvacancyobject"])
{
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  OBJECT_TYPE: String
    OBJECT_ID: String
    TERM_NO: String 
    TERM_TEXT: String #<Standart>
    VALID_FROM: String #date
    VALID_TO: String #date
    COST_OBJECT_TYPE: String
    COST_OBJECT_ID: String
}

type  ExtensionoutobjectType @node( labels: ["Extensionoutobject"])
{
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  STRUCTURE: String  #(sap deki field adı)
    VALUEPART1:String  # örn. 1-14-28-001-10062, //Mahal Unique ID(Bölge ID-BlokGrup ID- Blok Id- Kat ID- Sap Code)
    VALUEPART2:String 
    VALUEPART3:String
    VALUEPART4:String
} 

type ObjectaddressobjectType @node( labels: ["Objectaddressobject"]) {
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  OBJECT_TYPE: String
  OBJECT_ID: String
  STREET_LNG: String
  HOUSE_NO: String
  CITY: String
  POSTL_COD1: String
  COUNTRY: String
  REGION: String
  ADDRESS_TEXT: String
  STR_SUPPL1: String
  STR_SUPPL2: String
  STR_SUPPL3: String
  LOCATION: String
  HOUSE_NO2: String
  DISTRICT: String
  BUILDING: String
  TAX_JUR_CODE: String
} 

type MAHALTYPE @node( labels: ["MAHAL"]) {
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

     code: String
     name: String 

    
    COSETTLE_PARAM: COSETTLEPARAMTYPE  @relationship(type: "COSETTLEPARAMRELATION", direction: OUT, properties: "CosettleParamProperties") 
    RENTAL_OBJECT: RENTALOBJECTTYPE @relationship(type: "RENTALOBJECTRELATION", direction: OUT, properties: "RentalObjectProperties")

    MEASUREMENT: [MeasurementobjectType!]! @relationship(type: "MEASUREMENTRELATION", direction: OUT, properties: "MeasurementProperties")
    OPTION_RATE: [OptionrateobjectType!]! @relationship(type: "OPTIONRATERELATION", direction: OUT, properties: "OptionRateProperties")
    OCCUPANCY: [OccupancyobjectType!]! @relationship(type: "OCCUPANCYRELATION", direction: OUT, properties: "OccupancyProperties")
    STATUS: [StatusobjectType!]! @relationship(type: "STATUSRELATION", direction: OUT, properties: "StatusProperties")
    TERM_ORG_ASSIGNMENT: [TermorgassignmentobjectType!]! @relationship(type: "TERMORGASSIGNMENTRELATION", direction: OUT, properties: "TermOrgAssigmentProperties")
    TERM_PAYMENT: [TermpaymentobjectType!]! @relationship(type: "TERMPAYMENTRELATION", direction: OUT, properties: "TermPaymentProperties")
    TERM_RHYTHM: [TermrhythmobjectType!]! @relationship(type: "TERMRHYTHMRELATION", direction: OUT, properties: "TermRhythmProperties")
    TERM_VACANCY: [TermvacancyobjectType!]! @relationship(type: "TERMVACANCYRELATION", direction: OUT, properties: "TermVacancyProperties")

    EXTENSION_OUT: [ExtensionoutobjectType!]! @relationship(type: "EXTENSIONOUTRELATION", direction: OUT, properties: "ExtensionOutProperties")
    OBJECT_ADDRESS: [ObjectaddressobjectType!]!  @relationship(type: "OBJECTADDRESSRELATION", direction: OUT, properties: "ObjectAddressProperties") 

    blokblokgrup: BLOKGRUPTYPE @relationship(type: "FLOORMAHALRELATION", direction: IN, properties: "FloorMahalProperties")
    transactions: [TransactionType!]! @relationship(type: "TRANSACTIONRELATION", direction: OUT, properties: "TransactionProperties")
    parentOfMahal: SapMain!  @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}


type BLOKGRUPTYPE  @node( labels: ["BLOKGRUP"]){
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  COMP_CODE: String
    BUSINESS_ENTITY: String #Bölge ID (Baştaki 0'lar silinecek)
    BUSINESS_ENTITY_TEXT: String #TVF // Bölge Display Name
    BUILDING: String
    IDENT_OBJECT_TYPE: String
    IDENT_KEY: String
    CREATION_USER: String
    CREATION_DATE: String #date
    CREATION_TIME: String #16:09:09 
    LASTCHANGE_USER: String
    LASTCHANGE_DATE: String #date
    LASTCHANGE_TIME: String #08:05:55
    BUILDING_TEXT: String #K2K3 BLOKLAR //Blok Display Name
    BUILDING_TYPE: String #Blokgrup ID
    BUILDING_TYPE_TEXT: String #S BLOKLAR //Blokgrup Display Name
    BUILDING_CONDITION: String
    CONSTRUCTION_YEAR: String
    MODERNIZATION_YEAR: String
    RECONSTRUCTION_YEAR: String
    BEGIN_CONSTRUCTION_YEAR: String
    READY_FOR_OCCUPANCY_DATE: String #date
    COMPLETION_DATE: String  #date
    FINAL_INSPECTION_DATE: String #date
    PLANNING_INQUIRY_DATE: String #date
    PRIOR_NOTICE_DATE: String #date
    BUILDING_PERMIT_APPLIC_DATE: String #date
    BUILDING_PERMIT_DATE: String #date
    TRANSF_USE_AND_ENCUMBR_DATE:String #date
    SALE_DATE: String #date
    PLANNED_SALE_DATE: String #date
    USAGE_END_DATE: String #date
    BUILDING_PERMIT_NOTE: String #Blok ID
    BUILDING_VALUE: Float
    CURRENT_BUILDING_VALUE: Float
    AMOUNT_PER_VOLUME: Float
    HAS_HIST_SITE_PROTECTION: String
    ASSESSMENT_VALUE: Float
    ASSESSMENT_VALUE_YEAR: String
    INSURANCE_VALUE: Float
    INSURANCE_VALUE_TYPE: String
    HERITABLE_BLDG_RIGHT_IND: String
    REPR_LIST_OF_RENTS: String
    LOCATION_CLASS: String
    MAIN_USAGE_TYPE: String
    PUBLIC_FUNDING_FROM: String
    PUBLIC_FUNDING_TO: String #date
    FLOORS: Float
    BASEMENTS: Float
    TOP_FLOOR: String
    ELEVATOR_TO_FLOOR: String
    MUNICIPALITY_KEY: String
    HAS_CURR_OCC_PRINC: String
    UNIT_VOLUME: String
    CURRENCY: String
    CURRENCY_ISO: String
    AUTHORIZATION_GROUP: String
    OBJECT_VALID_FROM: String #date
    OBJECT_VALID_TO: String #date
    REAL_VALID_FROM: String #date
    REAL_VALID_TO: String #date
    RESPONSIBLE: String
    STAT_PROF: String
    MANDATE_OBJECT_ID: String
    MANDATE_MNG_OBJECT_ID: String
    MANDATE_CR_OBJECT_ID: String
    USES_REPR_LIST_OF_RENTS: String
    OBJECTADDRESS: [ObjectaddressobjectType!]!  @relationship(type: "OBJECTADDRESSRELATION", direction: OUT, properties: "ObjectAddressProperties") 

    floormahals: [MAHALTYPE!]! @relationship(type: "FLOORMAHALRELATION", direction: OUT, properties: "FloorMahalProperties")
}

type TransactionType @node( labels: ["Transaction"]) {
  uid: ID @id

  key: String
  createdAt: String
  updatedAt: String
  isActive: Boolean
  canDisplay: Boolean
  isDeleted: Boolean
  canDelete: Boolean
  externalNode: Boolean

  TRANSACTION_ID: String #"a6203e79-326f-4bd3-9842-86b4467a2ad1", // Her request için oluşturulmuş unique number, response'da da gelmesini bekliyoruz
  TRANSACTION_TYPE: String # "1", //1 Create, 2 Update, 3 Block, 4 Unblock
}

type SapMain  @node( labels: ["Sap_tr"]) {
  uid: ID @id

  canCopied:	Boolean
  canDelete:	Boolean
  isActive:	Boolean
  isDeleted:	Boolean
  isRoot:	Boolean
  language:	String
  name:	Boolean
  realm:	Boolean
}

`;

export default SapModuleSchema;
