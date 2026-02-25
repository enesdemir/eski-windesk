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




export class MASTER_DATA {
  RENTAL_OBJECT?: RENTAL_OBJECT;
  Extension_out_object?: Extension_out_object;
}


  

