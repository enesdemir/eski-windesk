
/*
 * -------------------------------------------------------
 * THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
 * -------------------------------------------------------
 */

/* tslint:disable */
/* eslint-disable */

export interface COSETTLE_PARAM {
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    SETTLEMENT_PROFILE?: Nullable<string>;
    STRATEGY_SEQUENCE?: Nullable<string>;
    ALLOCATION_STRUCTURE?: Nullable<string>;
    SETTLEMENT_COST_ELEMENT?: Nullable<string>;
    SOURCE_STRUCTURE?: Nullable<string>;
    ASVAL_DATE?: Nullable<string>;
    PA_TRANSFER_STRUCTURE?: Nullable<string>;
    ENTERED_BY?: Nullable<string>;
    CREATED_ON?: Nullable<string>;
    LAST_CHANGED_BY?: Nullable<string>;
    CHANGED_ON?: Nullable<string>;
    INCORRECT_UPDATE?: Nullable<string>;
    YEAR_LAST_USED?: Nullable<string>;
    PERIOD_LAST_USED?: Nullable<string>;
    TIME_CREATED?: Nullable<number>;
    SETTLEMENT_RULE_TEXT?: Nullable<string>;
}

export interface RENTAL_OBJECT {
    COMP_CODE?: Nullable<string>;
    BUSINESS_ENTITY?: Nullable<string>;
    RENTAL_OBJECT?: Nullable<string>;
    RENTAL_OBJECT_TYPE?: Nullable<string>;
    USAGE_TYPE?: Nullable<string>;
    POOL_SPACE?: Nullable<string>;
    IDENT_OBJECT_TYPE?: Nullable<string>;
    IDENT_KEY?: Nullable<string>;
    CREATION_USER?: Nullable<string>;
    CREATION_DATE?: Nullable<string>;
    CREATION_TIME?: Nullable<string>;
    LASTCHANGE_USER?: Nullable<string>;
    LASTCHANGE_DATE?: Nullable<string>;
    LASTCHANGE_TIME?: Nullable<string>;
    RENTAL_OBJECT_TEXT?: Nullable<string>;
    PROPERTY?: Nullable<string>;
    BUILDING?: Nullable<string>;
    RENTAL_UNIT_OLD_SYSTEM?: Nullable<string>;
    INITIAL_USAGE_DATE?: Nullable<string>;
    SUBSEQUENT_RENTAL_DATE?: Nullable<string>;
    RESERVED_FROM?: Nullable<string>;
    RESERVED_TO?: Nullable<string>;
    BUILDING_PART?: Nullable<string>;
    REPR_LIST_OF_RENTS?: Nullable<string>;
    FIXTURES_FITTINGS_CATEGORY?: Nullable<string>;
    LOCATION_CLASS?: Nullable<string>;
    INCR_OR_REDUCT_TO_REP_RENT?: Nullable<number>;
    BASE_VAL_FOR_GROUPING_IN_RLR?: Nullable<string>;
    PERC_VAL_FOR_GROUPING_IN_RLR?: Nullable<number>;
    PERCENTAGE_RATE_INCREASE?: Nullable<number>;
    RSN_FOR_VARIANCE_IN_PERC_INC?: Nullable<string>;
    PARKING_SPACE_NO?: Nullable<string>;
    IS_SEPARATE_OWNERSHIP?: Nullable<string>;
    FLOOR?: Nullable<string>;
    FLOOR_TEXT?: Nullable<string>;
    LOCATION_ON_FLOOR?: Nullable<string>;
    TOP_FLOOR?: Nullable<string>;
    MODERNIZATION_DATE?: Nullable<string>;
    IS_COMMON_USAGE_POSSIBLE?: Nullable<string>;
    FIRST_POSTING_DATE?: Nullable<string>;
    AUTHORIZATION_GROUP?: Nullable<string>;
    HAS_CURR_OCC_PRINC?: Nullable<string>;
    BUILDING_AGE_CATEGORY?: Nullable<string>;
    SIZE_CLASS?: Nullable<string>;
    REPR_LIST_OF_RENTS_LABEL?: Nullable<string>;
    OBJECT_VALID_FROM?: Nullable<string>;
    OBJECT_VALID_TO?: Nullable<string>;
    REAL_VALID_FROM?: Nullable<string>;
    REAL_VALID_TO?: Nullable<string>;
    RESPONSIBLE?: Nullable<string>;
    STAT_PROF?: Nullable<string>;
    CASH_FLOW_LOCKED_TO_DATE?: Nullable<string>;
    NOT_CONSIDER_RE_SEARCH?: Nullable<string>;
    NEIGHBORHOOD_01?: Nullable<string>;
    NEIGHBORHOOD_02?: Nullable<string>;
    NEIGHBORHOOD_03?: Nullable<string>;
    IS_COMMON_PROPERTY?: Nullable<string>;
    MANDATE_OBJECT_ID?: Nullable<string>;
    MANDATE_MNG_OBJECT_ID?: Nullable<string>;
    MANDATE_CR_OBJECT_ID?: Nullable<string>;
    USES_REPR_LIST_OF_RENTS?: Nullable<string>;
    CASH_FLOW_START_DATE?: Nullable<string>;
    POSTING_START_DATE?: Nullable<string>;
    OFFERED_OBJECT_ID?: Nullable<string>;
    OFFERED_OBJECT_EXT_ID?: Nullable<string>;
}

export interface Extension_out_object {
    STRUCTURE?: Nullable<string>;
    VALUEPART1?: Nullable<string>;
    VALUEPART2?: Nullable<string>;
    VALUEPART3?: Nullable<string>;
    VALUEPART4?: Nullable<string>;
}

export interface Measurement_object {
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    MEASUREMENT?: Nullable<string>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    VALUE_AVAIL?: Nullable<number>;
    UNIT?: Nullable<string>;
    UNIT_ISO?: Nullable<string>;
    VALUE_COMPL?: Nullable<number>;
    VALUE_SET_MANUALLY?: Nullable<string>;
    VALUE_IS_HIERARCHICAL?: Nullable<string>;
    TOTAL_MEASUREMENT?: Nullable<string>;
}

export interface Occupancy_object {
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    OCCUPANCY_FROM?: Nullable<string>;
    OCCUPANCY_TO?: Nullable<string>;
    VACANCY_REASON?: Nullable<string>;
    IS_VACANT?: Nullable<string>;
    INFLUENCE_FOR_RENTAL?: Nullable<string>;
    INFLUENCE_FOR_RENEWAL?: Nullable<string>;
    TERM_NO?: Nullable<string>;
    OCCUPANCY_OBJECT_TYPE?: Nullable<string>;
    OCCUPANCY_OBJECT_ID?: Nullable<string>;
    RESERVING_OBJECT_TYPE?: Nullable<string>;
    RESERVING_OBJECT_ID?: Nullable<string>;
    NOTIFICATION_DATE?: Nullable<string>;
    LATEST_CONTRACT_END_DATE?: Nullable<string>;
    CN_OFFER_ID?: Nullable<string>;
}

export interface Option_rate_object {
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    OPTION_METHOD?: Nullable<string>;
    OPTION_RATE?: Nullable<number>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    OPTION_RATE_DELETE?: Nullable<string>;
}

export interface Status_object {
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    STAT_PROF?: Nullable<string>;
    STATUS_TEXT?: Nullable<string>;
    STATUS_DSCR?: Nullable<string>;
    LANGU?: Nullable<string>;
    LANGU_ISO?: Nullable<string>;
    INACTIVE?: Nullable<string>;
    IS_SYSTEM_STATUS?: Nullable<string>;
}

export interface Term_payment_object {
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    TERM_NO?: Nullable<string>;
    TERM_TEXT?: Nullable<string>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    PYMT_METH?: Nullable<string>;
    PMNT_BLOCK?: Nullable<string>;
    PMNTTRMS?: Nullable<string>;
    HOUSEBANKID?: Nullable<string>;
    BANKDETAILID?: Nullable<string>;
    NOTETOPAYEE?: Nullable<string>;
    DUNN_AREA?: Nullable<string>;
    DUNN_BLOCK?: Nullable<string>;
    ACC_DET_KEY?: Nullable<string>;
    TAX_TYPE?: Nullable<string>;
    TAX_GROUP?: Nullable<string>;
    IS_GROSS?: Nullable<string>;
    PARTNER?: Nullable<string>;
    COST_OBJECT_TYPE?: Nullable<string>;
    COST_OBJECT_ID?: Nullable<string>;
    HOUSEBANK_ACCOUNT?: Nullable<string>;
    PYMT_METH_CRMO?: Nullable<string>;
    DUNN_KEY?: Nullable<string>;
    TAXJURCODE?: Nullable<string>;
    CURRENCY_TRANSLATION_RULE?: Nullable<string>;
    ISPARTNERBLOCKED?: Nullable<string>;
    SEPA_MANDATE_ID?: Nullable<string>;
    SEPA_CREDITOR_ID?: Nullable<string>;
    TAX_COUNTRY?: Nullable<string>;
}

export interface Term_org_assignment_object {
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    TERM_NO?: Nullable<string>;
    TERM_TEXT?: Nullable<string>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    BUS_AREA?: Nullable<string>;
    PROFIT_CTR?: Nullable<string>;
    TAXJURCODE?: Nullable<string>;
    FUND?: Nullable<string>;
    FUNDS_CTR?: Nullable<string>;
    CMMT_ITEM?: Nullable<string>;
    FUNC_AREA?: Nullable<string>;
    GRANT_NBR?: Nullable<string>;
    MEASURE?: Nullable<string>;
    BUDGETPERIOD?: Nullable<string>;
}

export interface Term_rhythm_object {
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    TERM_NO?: Nullable<string>;
    TERM_TEXT?: Nullable<string>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    FREQUENCY?: Nullable<string>;
    FREQUENCY_UNIT?: Nullable<string>;
    STARTING_WEEK?: Nullable<string>;
    STARTING_MONTH?: Nullable<string>;
    CONDITION_AMOUNT_REF?: Nullable<string>;
    CONDITION_AMOUNT_DIFF?: Nullable<string>;
    PRO_RATA_METHOD?: Nullable<string>;
    PRO_RATA_METHOD_CALCULATION?: Nullable<string>;
    PAYMENT_FORM?: Nullable<string>;
    FREQUENCY_START?: Nullable<string>;
    DUE_DATE_CORR_RULE?: Nullable<string>;
    DUE_DATE_CORR_DAY?: Nullable<number>;
    DUE_DATE_CORR_MONTH?: Nullable<number>;
    DUE_DATE_CORR_YEAR?: Nullable<number>;
    DUE_DATE_CORR_CAL?: Nullable<number>;
    DUE_DATE_CORR_UNIT?: Nullable<string>;
    FACTORY_CALENDAR?: Nullable<string>;
    DUE_DATE_MOVE_BEGIN?: Nullable<string>;
    DUE_DATE_MOVE_END?: Nullable<string>;
    FIXED_PERIOD?: Nullable<string>;
}

export interface Term_vacancy_object {
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    TERM_NO?: Nullable<string>;
    TERM_TEXT?: Nullable<string>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    COST_OBJECT_TYPE?: Nullable<string>;
    COST_OBJECT_ID?: Nullable<string>;
}

export interface Object_address_object {
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    STREET_LNG?: Nullable<string>;
    HOUSE_NO?: Nullable<string>;
    CITY?: Nullable<string>;
    POSTL_COD1?: Nullable<string>;
    COUNTRY?: Nullable<string>;
    REGION?: Nullable<string>;
    ADDRESS_TEXT?: Nullable<string>;
    STR_SUPPL1?: Nullable<string>;
    STR_SUPPL2?: Nullable<string>;
    STR_SUPPL3?: Nullable<string>;
    LOCATION?: Nullable<string>;
    HOUSE_NO2?: Nullable<string>;
    DISTRICT?: Nullable<string>;
    BUILDING?: Nullable<string>;
    TAX_JUR_CODE?: Nullable<string>;
}

export interface MAHAL {
    code?: Nullable<string>;
    name?: Nullable<string>;
    OBJECT_ADDRESS?: Nullable<Object_address_object>;
    COSETTLE_PARAM?: Nullable<COSETTLE_PARAM>;
    RENTAL_OBJECT?: Nullable<RENTAL_OBJECT>;
    EXTENSION_OUT?: Nullable<Nullable<Extension_out_object>[]>;
    MEASUREMENT?: Nullable<Nullable<Measurement_object>[]>;
    OPTION_RATE?: Nullable<Nullable<Option_rate_object>[]>;
    OCCUPANCY?: Nullable<Nullable<Occupancy_object>[]>;
    STATUS?: Nullable<Nullable<Status_object>[]>;
    TERM_ORG_ASSIGNMENT?: Nullable<Nullable<Term_org_assignment_object>[]>;
    TERM_PAYMENT?: Nullable<Nullable<Term_payment_object>[]>;
    TERM_RHYTHM?: Nullable<Nullable<Term_rhythm_object>[]>;
    TERM_VACANCY?: Nullable<Nullable<Term_vacancy_object>[]>;
}

export interface BLOKGRUP {
    COMP_CODE?: Nullable<string>;
    BUSINESS_ENTITY?: Nullable<string>;
    BUSINESS_ENTITY_TEXT?: Nullable<string>;
    BUILDING?: Nullable<string>;
    IDENT_OBJECT_TYPE?: Nullable<string>;
    IDENT_KEY?: Nullable<string>;
    CREATION_USER?: Nullable<string>;
    CREATION_DATE?: Nullable<string>;
    CREATION_TIME?: Nullable<string>;
    LASTCHANGE_USER?: Nullable<string>;
    LASTCHANGE_DATE?: Nullable<string>;
    LASTCHANGE_TIME?: Nullable<string>;
    BUILDING_TEXT?: Nullable<string>;
    BUILDING_TYPE?: Nullable<string>;
    BUILDING_TYPE_TEXT?: Nullable<string>;
    BUILDING_CONDITION?: Nullable<string>;
    CONSTRUCTION_YEAR?: Nullable<string>;
    MODERNIZATION_YEAR?: Nullable<string>;
    RECONSTRUCTION_YEAR?: Nullable<string>;
    BEGIN_CONSTRUCTION_YEAR?: Nullable<string>;
    READY_FOR_OCCUPANCY_DATE?: Nullable<string>;
    COMPLETION_DATE?: Nullable<string>;
    FINAL_INSPECTION_DATE?: Nullable<string>;
    PLANNING_INQUIRY_DATE?: Nullable<string>;
    PRIOR_NOTICE_DATE?: Nullable<string>;
    BUILDING_PERMIT_APPLIC_DATE?: Nullable<string>;
    BUILDING_PERMIT_DATE?: Nullable<string>;
    TRANSF_USE_AND_ENCUMBR_DATE?: Nullable<string>;
    SALE_DATE?: Nullable<string>;
    PLANNED_SALE_DATE?: Nullable<string>;
    USAGE_END_DATE?: Nullable<string>;
    BUILDING_PERMIT_NOTE?: Nullable<string>;
    BUILDING_VALUE?: Nullable<number>;
    CURRENT_BUILDING_VALUE?: Nullable<number>;
    AMOUNT_PER_VOLUME?: Nullable<number>;
    HAS_HIST_SITE_PROTECTION?: Nullable<string>;
    ASSESSMENT_VALUE?: Nullable<number>;
    ASSESSMENT_VALUE_YEAR?: Nullable<string>;
    INSURANCE_VALUE?: Nullable<number>;
    INSURANCE_VALUE_TYPE?: Nullable<string>;
    HERITABLE_BLDG_RIGHT_IND?: Nullable<string>;
    REPR_LIST_OF_RENTS?: Nullable<string>;
    LOCATION_CLASS?: Nullable<string>;
    MAIN_USAGE_TYPE?: Nullable<string>;
    PUBLIC_FUNDING_FROM?: Nullable<string>;
    PUBLIC_FUNDING_TO?: Nullable<string>;
    FLOORS?: Nullable<number>;
    BASEMENTS?: Nullable<number>;
    TOP_FLOOR?: Nullable<string>;
    ELEVATOR_TO_FLOOR?: Nullable<string>;
    MUNICIPALITY_KEY?: Nullable<string>;
    HAS_CURR_OCC_PRINC?: Nullable<string>;
    UNIT_VOLUME?: Nullable<string>;
    CURRENCY?: Nullable<string>;
    CURRENCY_ISO?: Nullable<string>;
    AUTHORIZATION_GROUP?: Nullable<string>;
    OBJECT_VALID_FROM?: Nullable<string>;
    OBJECT_VALID_TO?: Nullable<string>;
    REAL_VALID_FROM?: Nullable<string>;
    REAL_VALID_TO?: Nullable<string>;
    RESPONSIBLE?: Nullable<string>;
    STAT_PROF?: Nullable<string>;
    MANDATE_OBJECT_ID?: Nullable<string>;
    MANDATE_MNG_OBJECT_ID?: Nullable<string>;
    MANDATE_CR_OBJECT_ID?: Nullable<string>;
    USES_REPR_LIST_OF_RENTS?: Nullable<string>;
}

export interface MASTER_DATA {
    MAHAL?: Nullable<MAHAL>;
    BLOKGRUP?: Nullable<BLOKGRUP>;
}

export interface Data {
    TRANSACTION_ID?: Nullable<string>;
    TRANSACTION_TYPE?: Nullable<string>;
    MASTER_DATA?: Nullable<MASTER_DATA>;
}

export interface ObjectAddressProperties {
    isDeleted?: Nullable<boolean>;
}

export interface CosettleParamProperties {
    isDeleted?: Nullable<boolean>;
}

export interface RentalObjectProperties {
    isDeleted?: Nullable<boolean>;
}

export interface ExtensionOutProperties {
    isDeleted?: Nullable<boolean>;
}

export interface MeasurementProperties {
    isDeleted?: Nullable<boolean>;
}

export interface OptionRateProperties {
    isDeleted?: Nullable<boolean>;
}

export interface OccupancyProperties {
    isDeleted?: Nullable<boolean>;
}

export interface StatusProperties {
    isDeleted?: Nullable<boolean>;
}

export interface TermOrgAssigmentProperties {
    isDeleted?: Nullable<boolean>;
}

export interface TermPaymentProperties {
    isDeleted?: Nullable<boolean>;
}

export interface TermRhythmProperties {
    isDeleted?: Nullable<boolean>;
}

export interface TermVacancyProperties {
    isDeleted?: Nullable<boolean>;
}

export interface FloorMahalProperties {
    isDeleted?: Nullable<boolean>;
}

export interface TransactionProperties {
    isDeleted?: Nullable<boolean>;
}

export interface ParentOfProperties {
    isDeleted?: Nullable<boolean>;
}

export interface COSETTLEPARAMTYPE {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    SETTLEMENT_PROFILE?: Nullable<string>;
    STRATEGY_SEQUENCE?: Nullable<string>;
    ALLOCATION_STRUCTURE?: Nullable<string>;
    SETTLEMENT_COST_ELEMENT?: Nullable<string>;
    SOURCE_STRUCTURE?: Nullable<string>;
    ASVAL_DATE?: Nullable<string>;
    PA_TRANSFER_STRUCTURE?: Nullable<string>;
    ENTERED_BY?: Nullable<string>;
    CREATED_ON?: Nullable<string>;
    LAST_CHANGED_BY?: Nullable<string>;
    CHANGED_ON?: Nullable<string>;
    INCORRECT_UPDATE?: Nullable<string>;
    YEAR_LAST_USED?: Nullable<string>;
    PERIOD_LAST_USED?: Nullable<string>;
    TIME_CREATED?: Nullable<number>;
    SETTLEMENT_RULE_TEXT?: Nullable<string>;
}

export interface RENTALOBJECTTYPE {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    COMP_CODE?: Nullable<string>;
    BUSINESS_ENTITY?: Nullable<string>;
    RENTAL_OBJECT?: Nullable<string>;
    RENTAL_OBJECT_TYPE?: Nullable<string>;
    USAGE_TYPE?: Nullable<string>;
    POOL_SPACE?: Nullable<string>;
    IDENT_OBJECT_TYPE?: Nullable<string>;
    IDENT_KEY?: Nullable<string>;
    CREATION_USER?: Nullable<string>;
    CREATION_DATE?: Nullable<string>;
    CREATION_TIME?: Nullable<string>;
    LASTCHANGE_USER?: Nullable<string>;
    LASTCHANGE_DATE?: Nullable<string>;
    LASTCHANGE_TIME?: Nullable<string>;
    RENTAL_OBJECT_TEXT?: Nullable<string>;
    PROPERTY?: Nullable<string>;
    BUILDING?: Nullable<string>;
    RENTAL_UNIT_OLD_SYSTEM?: Nullable<string>;
    INITIAL_USAGE_DATE?: Nullable<string>;
    SUBSEQUENT_RENTAL_DATE?: Nullable<string>;
    RESERVED_FROM?: Nullable<string>;
    RESERVED_TO?: Nullable<string>;
    BUILDING_PART?: Nullable<string>;
    REPR_LIST_OF_RENTS?: Nullable<string>;
    FIXTURES_FITTINGS_CATEGORY?: Nullable<string>;
    LOCATION_CLASS?: Nullable<string>;
    INCR_OR_REDUCT_TO_REP_RENT?: Nullable<number>;
    BASE_VAL_FOR_GROUPING_IN_RLR?: Nullable<string>;
    PERC_VAL_FOR_GROUPING_IN_RLR?: Nullable<number>;
    PERCENTAGE_RATE_INCREASE?: Nullable<number>;
    RSN_FOR_VARIANCE_IN_PERC_INC?: Nullable<string>;
    PARKING_SPACE_NO?: Nullable<string>;
    IS_SEPARATE_OWNERSHIP?: Nullable<string>;
    FLOOR?: Nullable<string>;
    FLOOR_TEXT?: Nullable<string>;
    LOCATION_ON_FLOOR?: Nullable<string>;
    TOP_FLOOR?: Nullable<string>;
    MODERNIZATION_DATE?: Nullable<string>;
    IS_COMMON_USAGE_POSSIBLE?: Nullable<string>;
    FIRST_POSTING_DATE?: Nullable<string>;
    AUTHORIZATION_GROUP?: Nullable<string>;
    HAS_CURR_OCC_PRINC?: Nullable<string>;
    BUILDING_AGE_CATEGORY?: Nullable<string>;
    SIZE_CLASS?: Nullable<string>;
    REPR_LIST_OF_RENTS_LABEL?: Nullable<string>;
    OBJECT_VALID_FROM?: Nullable<string>;
    OBJECT_VALID_TO?: Nullable<string>;
    REAL_VALID_FROM?: Nullable<string>;
    REAL_VALID_TO?: Nullable<string>;
    RESPONSIBLE?: Nullable<string>;
    STAT_PROF?: Nullable<string>;
    CASH_FLOW_LOCKED_TO_DATE?: Nullable<string>;
    NOT_CONSIDER_RE_SEARCH?: Nullable<string>;
    NEIGHBORHOOD_01?: Nullable<string>;
    NEIGHBORHOOD_02?: Nullable<string>;
    NEIGHBORHOOD_03?: Nullable<string>;
    IS_COMMON_PROPERTY?: Nullable<string>;
    MANDATE_OBJECT_ID?: Nullable<string>;
    MANDATE_MNG_OBJECT_ID?: Nullable<string>;
    MANDATE_CR_OBJECT_ID?: Nullable<string>;
    USES_REPR_LIST_OF_RENTS?: Nullable<string>;
    CASH_FLOW_START_DATE?: Nullable<string>;
    POSTING_START_DATE?: Nullable<string>;
    OFFERED_OBJECT_ID?: Nullable<string>;
    OFFERED_OBJECT_EXT_ID?: Nullable<string>;
}

export interface MeasurementobjectType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    MEASUREMENT?: Nullable<string>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    VALUE_AVAIL?: Nullable<number>;
    UNIT?: Nullable<string>;
    UNIT_ISO?: Nullable<string>;
    VALUE_COMPL?: Nullable<number>;
    VALUE_SET_MANUALLY?: Nullable<string>;
    VALUE_IS_HIERARCHICAL?: Nullable<string>;
    TOTAL_MEASUREMENT?: Nullable<string>;
}

export interface OccupancyobjectType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    OCCUPANCY_FROM?: Nullable<string>;
    OCCUPANCY_TO?: Nullable<string>;
    VACANCY_REASON?: Nullable<string>;
    IS_VACANT?: Nullable<string>;
    INFLUENCE_FOR_RENTAL?: Nullable<string>;
    INFLUENCE_FOR_RENEWAL?: Nullable<string>;
    TERM_NO?: Nullable<string>;
    OCCUPANCY_OBJECT_TYPE?: Nullable<string>;
    OCCUPANCY_OBJECT_ID?: Nullable<string>;
    RESERVING_OBJECT_TYPE?: Nullable<string>;
    RESERVING_OBJECT_ID?: Nullable<string>;
    NOTIFICATION_DATE?: Nullable<string>;
    LATEST_CONTRACT_END_DATE?: Nullable<string>;
    CN_OFFER_ID?: Nullable<string>;
}

export interface OptionrateobjectType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    OPTION_METHOD?: Nullable<string>;
    OPTION_RATE?: Nullable<number>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    OPTION_RATE_DELETE?: Nullable<string>;
}

export interface StatusobjectType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    STAT_PROF?: Nullable<string>;
    STATUS_TEXT?: Nullable<string>;
    STATUS_DSCR?: Nullable<string>;
    LANGU?: Nullable<string>;
    LANGU_ISO?: Nullable<string>;
    INACTIVE?: Nullable<string>;
    IS_SYSTEM_STATUS?: Nullable<string>;
}

export interface TermpaymentobjectType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    TERM_NO?: Nullable<string>;
    TERM_TEXT?: Nullable<string>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    PYMT_METH?: Nullable<string>;
    PMNT_BLOCK?: Nullable<string>;
    PMNTTRMS?: Nullable<string>;
    HOUSEBANKID?: Nullable<string>;
    BANKDETAILID?: Nullable<string>;
    NOTETOPAYEE?: Nullable<string>;
    DUNN_AREA?: Nullable<string>;
    DUNN_BLOCK?: Nullable<string>;
    ACC_DET_KEY?: Nullable<string>;
    TAX_TYPE?: Nullable<string>;
    TAX_GROUP?: Nullable<string>;
    IS_GROSS?: Nullable<string>;
    PARTNER?: Nullable<string>;
    COST_OBJECT_TYPE?: Nullable<string>;
    COST_OBJECT_ID?: Nullable<string>;
    HOUSEBANK_ACCOUNT?: Nullable<string>;
    PYMT_METH_CRMO?: Nullable<string>;
    DUNN_KEY?: Nullable<string>;
    TAXJURCODE?: Nullable<string>;
    CURRENCY_TRANSLATION_RULE?: Nullable<string>;
    ISPARTNERBLOCKED?: Nullable<string>;
    SEPA_MANDATE_ID?: Nullable<string>;
    SEPA_CREDITOR_ID?: Nullable<string>;
    TAX_COUNTRY?: Nullable<string>;
}

export interface TermorgassignmentobjectType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    TERM_NO?: Nullable<string>;
    TERM_TEXT?: Nullable<string>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    BUS_AREA?: Nullable<string>;
    PROFIT_CTR?: Nullable<string>;
    TAXJURCODE?: Nullable<string>;
    FUND?: Nullable<string>;
    FUNDS_CTR?: Nullable<string>;
    CMMT_ITEM?: Nullable<string>;
    FUNC_AREA?: Nullable<string>;
    GRANT_NBR?: Nullable<string>;
    MEASURE?: Nullable<string>;
    BUDGETPERIOD?: Nullable<string>;
}

export interface TermrhythmobjectType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    TERM_NO?: Nullable<string>;
    TERM_TEXT?: Nullable<string>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    FREQUENCY?: Nullable<string>;
    FREQUENCY_UNIT?: Nullable<string>;
    STARTING_WEEK?: Nullable<string>;
    STARTING_MONTH?: Nullable<string>;
    CONDITION_AMOUNT_REF?: Nullable<string>;
    CONDITION_AMOUNT_DIFF?: Nullable<string>;
    PRO_RATA_METHOD?: Nullable<string>;
    PRO_RATA_METHOD_CALCULATION?: Nullable<string>;
    PAYMENT_FORM?: Nullable<string>;
    FREQUENCY_START?: Nullable<string>;
    DUE_DATE_CORR_RULE?: Nullable<string>;
    DUE_DATE_CORR_DAY?: Nullable<number>;
    DUE_DATE_CORR_MONTH?: Nullable<number>;
    DUE_DATE_CORR_YEAR?: Nullable<number>;
    DUE_DATE_CORR_CAL?: Nullable<number>;
    DUE_DATE_CORR_UNIT?: Nullable<string>;
    FACTORY_CALENDAR?: Nullable<string>;
    DUE_DATE_MOVE_BEGIN?: Nullable<string>;
    DUE_DATE_MOVE_END?: Nullable<string>;
    FIXED_PERIOD?: Nullable<string>;
}

export interface TermvacancyobjectType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    TERM_NO?: Nullable<string>;
    TERM_TEXT?: Nullable<string>;
    VALID_FROM?: Nullable<string>;
    VALID_TO?: Nullable<string>;
    COST_OBJECT_TYPE?: Nullable<string>;
    COST_OBJECT_ID?: Nullable<string>;
}

export interface ExtensionoutobjectType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    STRUCTURE?: Nullable<string>;
    VALUEPART1?: Nullable<string>;
    VALUEPART2?: Nullable<string>;
    VALUEPART3?: Nullable<string>;
    VALUEPART4?: Nullable<string>;
}

export interface ObjectaddressobjectType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    OBJECT_TYPE?: Nullable<string>;
    OBJECT_ID?: Nullable<string>;
    STREET_LNG?: Nullable<string>;
    HOUSE_NO?: Nullable<string>;
    CITY?: Nullable<string>;
    POSTL_COD1?: Nullable<string>;
    COUNTRY?: Nullable<string>;
    REGION?: Nullable<string>;
    ADDRESS_TEXT?: Nullable<string>;
    STR_SUPPL1?: Nullable<string>;
    STR_SUPPL2?: Nullable<string>;
    STR_SUPPL3?: Nullable<string>;
    LOCATION?: Nullable<string>;
    HOUSE_NO2?: Nullable<string>;
    DISTRICT?: Nullable<string>;
    BUILDING?: Nullable<string>;
    TAX_JUR_CODE?: Nullable<string>;
}

export interface MAHALTYPE {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    code?: Nullable<string>;
    name?: Nullable<string>;
    COSETTLE_PARAM?: Nullable<COSETTLEPARAMTYPE>;
    RENTAL_OBJECT?: Nullable<RENTALOBJECTTYPE>;
    MEASUREMENT?: Nullable<Nullable<MeasurementobjectType>[]>;
    OPTION_RATE?: Nullable<Nullable<OptionrateobjectType>[]>;
    OCCUPANCY?: Nullable<Nullable<OccupancyobjectType>[]>;
    STATUS?: Nullable<Nullable<StatusobjectType>[]>;
    TERM_ORG_ASSIGNMENT?: Nullable<Nullable<TermorgassignmentobjectType>[]>;
    TERM_PAYMENT?: Nullable<Nullable<TermpaymentobjectType>[]>;
    TERM_RHYTHM?: Nullable<Nullable<TermrhythmobjectType>[]>;
    TERM_VACANCY?: Nullable<Nullable<TermvacancyobjectType>[]>;
    EXTENSION_OUT?: Nullable<Nullable<ExtensionoutobjectType>[]>;
    OBJECT_ADDRESS?: Nullable<Nullable<ObjectaddressobjectType>[]>;
    blokblokgrup?: Nullable<BLOKGRUPTYPE>;
    transactions?: Nullable<Nullable<TransactionType>[]>;
    parentOfMahal?: Nullable<SapMain>;
}

export interface BLOKGRUPTYPE {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    COMP_CODE?: Nullable<string>;
    BUSINESS_ENTITY?: Nullable<string>;
    BUSINESS_ENTITY_TEXT?: Nullable<string>;
    BUILDING?: Nullable<string>;
    IDENT_OBJECT_TYPE?: Nullable<string>;
    IDENT_KEY?: Nullable<string>;
    CREATION_USER?: Nullable<string>;
    CREATION_DATE?: Nullable<string>;
    CREATION_TIME?: Nullable<string>;
    LASTCHANGE_USER?: Nullable<string>;
    LASTCHANGE_DATE?: Nullable<string>;
    LASTCHANGE_TIME?: Nullable<string>;
    BUILDING_TEXT?: Nullable<string>;
    BUILDING_TYPE?: Nullable<string>;
    BUILDING_TYPE_TEXT?: Nullable<string>;
    BUILDING_CONDITION?: Nullable<string>;
    CONSTRUCTION_YEAR?: Nullable<string>;
    MODERNIZATION_YEAR?: Nullable<string>;
    RECONSTRUCTION_YEAR?: Nullable<string>;
    BEGIN_CONSTRUCTION_YEAR?: Nullable<string>;
    READY_FOR_OCCUPANCY_DATE?: Nullable<string>;
    COMPLETION_DATE?: Nullable<string>;
    FINAL_INSPECTION_DATE?: Nullable<string>;
    PLANNING_INQUIRY_DATE?: Nullable<string>;
    PRIOR_NOTICE_DATE?: Nullable<string>;
    BUILDING_PERMIT_APPLIC_DATE?: Nullable<string>;
    BUILDING_PERMIT_DATE?: Nullable<string>;
    TRANSF_USE_AND_ENCUMBR_DATE?: Nullable<string>;
    SALE_DATE?: Nullable<string>;
    PLANNED_SALE_DATE?: Nullable<string>;
    USAGE_END_DATE?: Nullable<string>;
    BUILDING_PERMIT_NOTE?: Nullable<string>;
    BUILDING_VALUE?: Nullable<number>;
    CURRENT_BUILDING_VALUE?: Nullable<number>;
    AMOUNT_PER_VOLUME?: Nullable<number>;
    HAS_HIST_SITE_PROTECTION?: Nullable<string>;
    ASSESSMENT_VALUE?: Nullable<number>;
    ASSESSMENT_VALUE_YEAR?: Nullable<string>;
    INSURANCE_VALUE?: Nullable<number>;
    INSURANCE_VALUE_TYPE?: Nullable<string>;
    HERITABLE_BLDG_RIGHT_IND?: Nullable<string>;
    REPR_LIST_OF_RENTS?: Nullable<string>;
    LOCATION_CLASS?: Nullable<string>;
    MAIN_USAGE_TYPE?: Nullable<string>;
    PUBLIC_FUNDING_FROM?: Nullable<string>;
    PUBLIC_FUNDING_TO?: Nullable<string>;
    FLOORS?: Nullable<number>;
    BASEMENTS?: Nullable<number>;
    TOP_FLOOR?: Nullable<string>;
    ELEVATOR_TO_FLOOR?: Nullable<string>;
    MUNICIPALITY_KEY?: Nullable<string>;
    HAS_CURR_OCC_PRINC?: Nullable<string>;
    UNIT_VOLUME?: Nullable<string>;
    CURRENCY?: Nullable<string>;
    CURRENCY_ISO?: Nullable<string>;
    AUTHORIZATION_GROUP?: Nullable<string>;
    OBJECT_VALID_FROM?: Nullable<string>;
    OBJECT_VALID_TO?: Nullable<string>;
    REAL_VALID_FROM?: Nullable<string>;
    REAL_VALID_TO?: Nullable<string>;
    RESPONSIBLE?: Nullable<string>;
    STAT_PROF?: Nullable<string>;
    MANDATE_OBJECT_ID?: Nullable<string>;
    MANDATE_MNG_OBJECT_ID?: Nullable<string>;
    MANDATE_CR_OBJECT_ID?: Nullable<string>;
    USES_REPR_LIST_OF_RENTS?: Nullable<string>;
    OBJECTADDRESS?: Nullable<Nullable<ObjectaddressobjectType>[]>;
    floormahals?: Nullable<Nullable<MAHALTYPE>[]>;
}

export interface TransactionType {
    uid?: Nullable<string>;
    key?: Nullable<string>;
    createdAt?: Nullable<string>;
    updatedAt?: Nullable<string>;
    isActive?: Nullable<boolean>;
    canDisplay?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    TRANSACTION_ID?: Nullable<string>;
    TRANSACTION_TYPE?: Nullable<string>;
}

export interface SapMain {
    uid?: Nullable<string>;
    canCopied?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isRoot?: Nullable<boolean>;
    language?: Nullable<string>;
    name?: Nullable<boolean>;
    realm?: Nullable<boolean>;
}

export interface DesigoMain {
    uid?: Nullable<string>;
    canCopied?: Nullable<boolean>;
    canDelete?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    isRoot?: Nullable<boolean>;
    name?: Nullable<string>;
    realm?: Nullable<string>;
    Desigo?: Nullable<Nullable<Desigo>[]>;
}

export interface Desigo {
    uid?: Nullable<string>;
    canDelete?: Nullable<boolean>;
    isActive?: Nullable<boolean>;
    isDeleted?: Nullable<boolean>;
    name?: Nullable<string>;
    endpoint?: Nullable<string>;
    payload?: Nullable<string>;
    trId?: Nullable<string>;
    DesigoMain?: Nullable<DesigoMain>;
    key?: Nullable<string>;
    referenceId?: Nullable<string>;
    createdAt?: Nullable<DateTime>;
    updatedAt?: Nullable<DateTime>;
    canDisplay?: Nullable<boolean>;
    externalNode?: Nullable<boolean>;
    className?: Nullable<string>;
    jointSpaceCode?: Nullable<string>;
    jointSpaceChildrenCodes?: Nullable<Nullable<string>[]>;
    partitionCode?: Nullable<string>;
    partitionChildrenCodes?: Nullable<Nullable<string>[]>;
}

export interface IQuery {
    getAllEmployees(): Nullable<Void> | Promise<Nullable<Void>>;
}

export type LocalDateTime = any;
export type DateTime = any;
export type JSON = any;
export type Void = any;
type Nullable<T> = T | null;
