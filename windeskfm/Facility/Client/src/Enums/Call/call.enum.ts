export enum ResultCode {
    WRONG_CALL="WRONG_CALL",
    REDIRECTED="REDIRECTED",
    SOLVED="SOLVED",
    MISSING_CALL="MISSING_CALL",
    LINE_CUT="LINE_CUT",
}

export enum CallStatus {
    OPEN="OPEN",
    WORK_IN_PROGRESS="WORK_IN_PROGRESS",
    CLOSED="CLOSED",
}

export enum CallDirection {
    INBOUND="INBOUND",
    OUTBOUND="OUTBOUND",
}

export enum Channel {
    PHONE="PHONE",
    WEB="WEB",
    MOBILE="MOBILE",
    EMAIL="EMAIL",
    OFFICIAL_LETTER="OFFICIAL_LETTER",
    AUDIT="AUDIT",
    ALARM="ALARM",
}

export enum CallListSource {
    END_USER="END_USER",
    HELP_DESK="HELP_DESK",
}

export enum SlaTypeEnum {
    SERVICE_DEFICIENCY="serviceDeficiency",
    USAGE_DEFICIENCY_HALF="usageDeficiencyHalf",
    USAGE_DEFICIENCY_COMPLETE="usageDeficiencyComplete",
}

export enum ProcessSource {
    CALL_CENTER="CALL_CENTER",
    HELP_DESK="HELP_DESK",
}

export enum CallSource {
    HELP_DESK="HELP_DESK",
    MISSED_CALL="MISSED_CALL",
    ISSUE="ISSUE",
}


