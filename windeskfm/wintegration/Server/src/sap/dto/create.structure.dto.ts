import { IsEmpty, IsNotEmpty, IsNumber, IsOptional, IsString} from "class-validator";


export class COSETTLE_PARAM {
  OBJECT_TYPE?: string;
  OBJECT_ID?: string;
  SETTLEMENT_PROFILE?: string;
  STRATEGY_SEQUENCE?: string;
  ALLOCATION_STRUCTURE?: string;
  SETTLEMENT_COST_ELEMENT?: string;
  SOURCE_STRUCTURE?: string;
  ASVAL_DATE?: string;
  PA_TRANSFER_STRUCTURE?: string;
  ENTERED_BY?: string;
  CREATED_ON?: string;
  LAST_CHANGED_BY?: string;
  CHANGED_ON?: string;
  INCORRECT_UPDATE?: string;
  YEAR_LAST_USED?: string;
  PERIOD_LAST_USED?: string;
  TIME_CREATED?: number;
  SETTLEMENT_RULE_TEXT?: string;
}

export class RENTAL_OBJECT {
  COMP_CODE?: string;
  BUSINESS_ENTITY?: string;
  RENTAL_OBJECT?: string;
  RENTAL_OBJECT_TYPE?: string;
  USAGE_TYPE?: string;
  POOL_SPACE?: string;
  IDENT_OBJECT_TYPE?: string;
  IDENT_KEY?: string;
  CREATION_USER?: string;
  CREATION_DATE?: string;
  CREATION_TIME?: string;
  LASTCHANGE_USER?: string;
  LASTCHANGE_DATE?: string;
  LASTCHANGE_TIME?: string;
  RENTAL_OBJECT_TEXT?: string;
  PROPERTY?: string;
  BUILDING?: string;
  RENTAL_UNIT_OLD_SYSTEM?: string;
  INITIAL_USAGE_DATE?: string;
  SUBSEQUENT_RENTAL_DATE?: string;
  RESERVED_FROM?: string;
  RESERVED_TO?: string;
  BUILDING_PART?: string;
  REPR_LIST_OF_RENTS?: string;
  FIXTURES_FITTINGS_CATEGORY?: string;
  LOCATION_CLASS?: string;
  INCR_OR_REDUCT_TO_REP_RENT?: number;
  BASE_VAL_FOR_GROUPING_IN_RLR?: string;
  PERC_VAL_FOR_GROUPING_IN_RLR?: number;
  PERCENTAGE_RATE_INCREASE?: number;
  RSN_FOR_VARIANCE_IN_PERC_INC?: string;
  PARKING_SPACE_NO?: string;
  IS_SEPARATE_OWNERSHIP?: string;
  FLOOR?: string;
  FLOOR_TEXT?: string;
  LOCATION_ON_FLOOR?: string;
  TOP_FLOOR?: string;
  MODERNIZATION_DATE?: string;
  IS_COMMON_USAGE_POSSIBLE?: string;
  FIRST_POSTING_DATE?: string;
  AUTHORIZATION_GROUP?: string;
  HAS_CURR_OCC_PRINC?: string;
  BUILDING_AGE_CATEGORY?: string;
  SIZE_CLASS?: string;
  REPR_LIST_OF_RENTS_LABEL?: string;
  OBJECT_VALID_FROM?: string;
  OBJECT_VALID_TO?: string;
  REAL_VALID_FROM?: string;
  REAL_VALID_TO?: string;
  RESPONSIBLE?: string;
  STAT_PROF?: string;
  CASH_FLOW_LOCKED_TO_DATE?: string;
  NOT_CONSIDER_RE_SEARCH?: string;
  NEIGHBORHOOD_01?: string;
  NEIGHBORHOOD_02?: string;
  NEIGHBORHOOD_03?: string;
  IS_COMMON_PROPERTY?: string;
  MANDATE_OBJECT_ID?: string;
  MANDATE_MNG_OBJECT_ID?: string;
  MANDATE_CR_OBJECT_ID?: string;
  USES_REPR_LIST_OF_RENTS?: string;
  CASH_FLOW_START_DATE?: string;
  POSTING_START_DATE?: string;
  OFFERED_OBJECT_ID?: string;
  OFFERED_OBJECT_EXT_ID?: string;
}

export class Extension_out_object {
  STRUCTURE?: string;
  VALUEPART1?: string;
  VALUEPART2?: string;
  VALUEPART3?: string;
  VALUEPART4?: string;
}

export class Measurement_object {
  OBJECT_TYPE?: string;
  OBJECT_ID?: string;
  MEASUREMENT?: string;
  VALID_FROM?: string;
  VALID_TO?: string;
  VALUE_AVAIL?: number;
  UNIT?: string;
  UNIT_ISO?: string;
  VALUE_COMPL?: number;
  VALUE_SET_MANUALLY?: string;
  VALUE_IS_HIERARCHICAL?: string;
  TOTAL_MEASUREMENT?: string;
}

export class Occupancy_object {
  OBJECT_TYPE?: string;
  OBJECT_ID?: string;
  OCCUPANCY_FROM?: string;
  OCCUPANCY_TO?: string;
  VACANCY_REASON?: string;
  IS_VACANT?: string;
  INFLUENCE_FOR_RENTAL?: string;
  INFLUENCE_FOR_RENEWAL?: string;
  TERM_NO?: string;
  OCCUPANCY_OBJECT_TYPE?: string;
  OCCUPANCY_OBJECT_ID?: string;
  RESERVING_OBJECT_TYPE?: string;
  RESERVING_OBJECT_ID?: string;
  NOTIFICATION_DATE?: string;
  LATEST_CONTRACT_END_DATE?: string;
  CN_OFFER_ID?: string;
}

export class Option_rate_object {
  OBJECT_TYPE?: string;
  OBJECT_ID?: string;
  OPTION_METHOD?: string;
  OPTION_RATE?: number;
  VALID_FROM?: string;
  VALID_TO?: string;
  OPTION_RATE_DELETE?: string;
}

export class Status_object {
  OBJECT_TYPE?: string;
  OBJECT_ID?: string;
  STAT_PROF?: string;
  STATUS_TEXT?: string;
  STATUS_DSCR?: string;
  LANGU?: string;
  LANGU_ISO?: string;
  INACTIVE?: string;
  IS_SYSTEM_STATUS?: string;
}

export class Term_payment_object {
  OBJECT_TYPE?: string;
  OBJECT_ID?: string;
  TERM_NO?: string;
  TERM_TEXT?: string;
  VALID_FROM?: string;
  VALID_TO?: string;
  PYMT_METH?: string;
  PMNT_BLOCK?: string;
  PMNTTRMS?: string;
  HOUSEBANKID?: string;
  BANKDETAILID?: string;
  NOTETOPAYEE?: string;
  DUNN_AREA?: string;
  DUNN_BLOCK?: string;
  ACC_DET_KEY?: string;
  TAX_TYPE?: string;
  TAX_GROUP?: string;
  IS_GROSS?: string;
  PARTNER?: string;
  COST_OBJECT_TYPE?: string;
  COST_OBJECT_ID?: string;
  HOUSEBANK_ACCOUNT?: string;
  PYMT_METH_CRMO?: string;
  DUNN_KEY?: string;
  TAXJURCODE?: string;
  CURRENCY_TRANSLATION_RULE?: string;
  ISPARTNERBLOCKED?: string;
  SEPA_MANDATE_ID?: string;
  SEPA_CREDITOR_ID?: string;
  TAX_COUNTRY?: string;
}

export class Term_org_assignment_object {
  OBJECT_TYPE?: string;
  OBJECT_ID?: string;
  TERM_NO?: string;
  TERM_TEXT?: string;
  VALID_FROM?: string;
  VALID_TO?: string;
  BUS_AREA?: string;
  PROFIT_CTR?: string;
  TAXJURCODE?: string;
  FUND?: string;
  FUNDS_CTR?: string;
  CMMT_ITEM?: string;
  FUNC_AREA?: string;
  GRANT_NBR?: string;
  MEASURE?: string;
  BUDGETPERIOD?: string;
}

export class Term_rhythm_object {
  OBJECT_TYPE?: string;
  OBJECT_ID?: string;
  TERM_NO?: string;
  TERM_TEXT?: string;
  VALID_FROM?: string;
  VALID_TO?: string;
  FREQUENCY?: string;
  FREQUENCY_UNIT?: string;
  STARTING_WEEK?: string;
  STARTING_MONTH?: string;
  CONDITION_AMOUNT_REF?: string;
  CONDITION_AMOUNT_DIFF?: string;
  PRO_RATA_METHOD?: string;
  PRO_RATA_METHOD_CALCULATION?: string;
  PAYMENT_FORM?: string;
  FREQUENCY_START?: string;
  DUE_DATE_CORR_RULE?: string;
  DUE_DATE_CORR_DAY?: number;
  DUE_DATE_CORR_MONTH?: number;
  DUE_DATE_CORR_YEAR?: number;
  DUE_DATE_CORR_CAL?: number;
  DUE_DATE_CORR_UNIT?: string;
  FACTORY_CALENDAR?: string;
  DUE_DATE_MOVE_BEGIN?: string;
  DUE_DATE_MOVE_END?: string;
  FIXED_PERIOD?: string;
}

export class Term_vacancy_object {
  OBJECT_TYPE?: string;
  OBJECT_ID?: string;
  TERM_NO?: string;
  TERM_TEXT?: string;
  VALID_FROM?: string;
  VALID_TO?: string;
  COST_OBJECT_TYPE?: string;
  COST_OBJECT_ID?: string;
}

export class Object_address_object {
  OBJECT_TYPE?: string;
  OBJECT_ID?: string;
  STREET_LNG?: string;
  HOUSE_NO?: string;
  CITY?: string;
  POSTL_COD1?: string;
  COUNTRY?: string;
  REGION?: string;
  ADDRESS_TEXT?: string;
  STR_SUPPL1?: string;
  STR_SUPPL2?: string;
  STR_SUPPL3?: string;
  LOCATION?: string;
  HOUSE_NO2?: string;
  DISTRICT?: string;
  BUILDING?: string;
  TAX_JUR_CODE?: string;
}

export class MAHAL {
  code?: string;
  name?: string;
  OBJECT_ADDRESS?: Object_address_object;
  COSETTLE_PARAM?: COSETTLE_PARAM;
  RENTAL_OBJECT?: RENTAL_OBJECT;
  EXTENSION_OUT?: Extension_out_object[];
  MEASUREMENT?: Measurement_object[];
  OPTION_RATE?: Option_rate_object[];
  OCCUPANCY?: Occupancy_object[];
  STATUS?: Status_object[];
  TERM_ORG_ASSIGNMENT?: Term_org_assignment_object[];
  TERM_PAYMENT?: Term_payment_object[];
  TERM_RHYTHM?: Term_rhythm_object[];
  TERM_VACANCY?: Term_vacancy_object[];
}

export class BLOKGRUP {
  COMP_CODE?: string;
  BUSINESS_ENTITY?: string;
  BUSINESS_ENTITY_TEXT?: string;
  BUILDING?: string;
  IDENT_OBJECT_TYPE?: string;
  IDENT_KEY?: string;
  CREATION_USER?: string;
  CREATION_DATE?: string;
  CREATION_TIME?: string;
  LASTCHANGE_USER?: string;
  LASTCHANGE_DATE?: string;
  LASTCHANGE_TIME?: string;
  BUILDING_TEXT?: string;
  BUILDING_TYPE?: string;
  BUILDING_TYPE_TEXT?: string;
  BUILDING_CONDITION?: string;
  CONSTRUCTION_YEAR?: string;
  MODERNIZATION_YEAR?: string;
  RECONSTRUCTION_YEAR?: string;
  BEGIN_CONSTRUCTION_YEAR?: string;
  READY_FOR_OCCUPANCY_DATE?: string;
  COMPLETION_DATE?: string;
  FINAL_INSPECTION_DATE?: string;
  PLANNING_INQUIRY_DATE?: string;
  PRIOR_NOTICE_DATE?: string;
  BUILDING_PERMIT_APPLIC_DATE?: string;
  BUILDING_PERMIT_DATE?: string;
  TRANSF_USE_AND_ENCUMBR_DATE?: string;
  SALE_DATE?: string;
  PLANNED_SALE_DATE?: string;
  USAGE_END_DATE?: string;
  BUILDING_PERMIT_NOTE?: string;
  BUILDING_VALUE?: number;
  CURRENT_BUILDING_VALUE?: number;
  AMOUNT_PER_VOLUME?: number;
  HAS_HIST_SITE_PROTECTION?: string;
  ASSESSMENT_VALUE?: number;
  ASSESSMENT_VALUE_YEAR?: string;
  INSURANCE_VALUE?: number;
  INSURANCE_VALUE_TYPE?: string;
  HERITABLE_BLDG_RIGHT_IND?: string;
  REPR_LIST_OF_RENTS?: string;
  LOCATION_CLASS?: string;
  MAIN_USAGE_TYPE?: string;
  PUBLIC_FUNDING_FROM?: string;
  PUBLIC_FUNDING_TO?: string;
  FLOORS?: number;
  BASEMENTS?: number;
  TOP_FLOOR?: string;
  ELEVATOR_TO_FLOOR?: string;
  MUNICIPALITY_KEY?: string;
  HAS_CURR_OCC_PRINC?: string;
  UNIT_VOLUME?: string;
  CURRENCY?: string;
  CURRENCY_ISO?: string;
  AUTHORIZATION_GROUP?: string;
  OBJECT_VALID_FROM?: string;
  OBJECT_VALID_TO?: string;
  REAL_VALID_FROM?: string;
  REAL_VALID_TO?: string;
  RESPONSIBLE?: string;
  STAT_PROF?: string;
  MANDATE_OBJECT_ID?: string;
  MANDATE_MNG_OBJECT_ID?: string;
  MANDATE_CR_OBJECT_ID?: string;
  USES_REPR_LIST_OF_RENTS?: string;
}

export class MASTER_DATA {
  MAHAL?: MAHAL;
  BLOKGRUP?: BLOKGRUP;
}

export class Data {
  @IsOptional()
  TRANSACTION_ID?: string;
  @IsOptional()
  TRANSACTION_TYPE?: string;
  @IsOptional()
  MASTER_DATA?: MASTER_DATA;
}


export class TaskData {
  @IsString()
  @IsNotEmpty()
  TRANSACTION_ID: string;

  @IsString()
  @IsNotEmpty()
  TRANSACTION_TYPE: string;

  @IsString()
  @IsNotEmpty()
  VALUEPART1: string;
  
  // @IsString()
  // @IsNotEmpty()
  // MEASUREMENT: string;

  // @IsNumber()
  // @IsNotEmpty()
  // VALUE_AVAIL: number;

  // @IsString()
  // @IsNotEmpty()
  // UNIT: string;

  @IsString()
  @IsNotEmpty()
  RENTAL_OBJECT: string;

  @IsString()
  @IsNotEmpty()
  USAGE_TYPE: string;

  @IsString()
  @IsNotEmpty()
  RENTAL_OBJECT_TEXT: string;

  @IsOptional()
  RENTAL_UNIT_OLD_SYSTEM: string;

  @IsString()
  @IsNotEmpty()
  FLOOR: string;

  @IsString()
  @IsNotEmpty()
  FLOOR_TEXT: string;

  @IsString()
  @IsNotEmpty()
  BUSINESS_ENTITY: string;

  @IsString()
  @IsNotEmpty()
  BUSINESS_ENTITY_TEXT: string;

  @IsString()
  @IsNotEmpty()
  BUILDING_TEXT: string;

  @IsString()
  @IsNotEmpty()
  BUILDING_TYPE: string;

  @IsString()
  @IsNotEmpty()
  BUILDING_TYPE_TEXT: string;

  @IsString()
  @IsNotEmpty()
  BUILDING_PERMIT_NOTE: string;




  
}
