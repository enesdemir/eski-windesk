/**
 * SLA Alarm Status Constants
 * 
 * Centralized constants for SLA alarm status values used throughout the application.
 * This ensures type safety, prevents typos, and provides a single source of truth.
 */

export const SLA_ALARM_STATUS = {
  ZAMANI_VAR: "ZAMANI VAR",
  KRITIK: "KRİTİK",
  ZAMANI_GECMIS: "ZAMANI GEÇMİŞ",
  BEKLEMEDE: "BEKLEMEDE",
  YANITLAMA_SURECINDE: "YANITLAMA SÜRECİNDE",
  KAPALI: "KAPALI",
} as const;

/**
 * Type representing all possible SLA alarm status values
 */
export type SlaAlarmStatus = typeof SLA_ALARM_STATUS[keyof typeof SLA_ALARM_STATUS];

/**
 * Array of all active statuses (excluding KAPALI)
 */
export const ACTIVE_SLA_ALARM_STATUSES = [
  SLA_ALARM_STATUS.ZAMANI_VAR,
  SLA_ALARM_STATUS.KRITIK,
  SLA_ALARM_STATUS.ZAMANI_GECMIS,
  SLA_ALARM_STATUS.BEKLEMEDE,
  SLA_ALARM_STATUS.YANITLAMA_SURECINDE,
] as const;

/**
 * Array of critical statuses (KRITIK and ZAMANI_GECMIS)
 */
export const CRITICAL_SLA_ALARM_STATUSES = [
  SLA_ALARM_STATUS.KRITIK,
  SLA_ALARM_STATUS.ZAMANI_GECMIS,
] as const;
