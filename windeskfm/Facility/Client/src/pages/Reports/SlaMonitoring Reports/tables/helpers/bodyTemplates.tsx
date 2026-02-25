/**
 * Body template components for table columns
 */

import React from "react";
import { COLORS } from "@/values/colors";
import { SLA_ALARM_STATUS } from "@/constants/slaAlarmStatus";
import type { SlaMonitoringRow } from "../types";
import { EMPTY_STRING_PLACEHOLDER } from "../constants";

/**
 * Body template for Duzeltme_Alarmi column
 */
export const alarmBodyTemplate = (rowData: SlaMonitoringRow): React.ReactElement => {
  const alarmValue = rowData.Duzeltme_Alarmi;
  if (!alarmValue || alarmValue === EMPTY_STRING_PLACEHOLDER) {
    return <span>{alarmValue || EMPTY_STRING_PLACEHOLDER}</span>;
  }

  const getBadgeStyle = () => {
    switch (alarmValue) {
      case SLA_ALARM_STATUS.ZAMANI_VAR:
        return {
          backgroundColor: `${COLORS.successLigth}20`,
          color: COLORS.successDark,
          border: `1.5px solid ${COLORS.successLigth}`,
          hoverBackground: `${COLORS.successLigth}30`,
        };
      case SLA_ALARM_STATUS.KRITIK:
        return {
          backgroundColor: `${COLORS.warningLight}20`,
          color: COLORS.warningDark,
          border: `1.5px solid ${COLORS.warningLight}`,
          hoverBackground: `${COLORS.warningLight}35`,
        };
      case SLA_ALARM_STATUS.ZAMANI_GECMIS:
        return {
          backgroundColor: `${COLORS.dangerLight}20`,
          color: COLORS.dangerDark,
          border: `1.5px solid ${COLORS.dangerLight}`,
          hoverBackground: `${COLORS.dangerLight}35`,
        };
      case SLA_ALARM_STATUS.BEKLEMEDE:
        return {
          backgroundColor: `#9fa9b720`,
          color: COLORS.bluegray_800,
          border: `1.5px solid #9fa9b7`,
          hoverBackground: `#9fa9b730`,
        };
      case SLA_ALARM_STATUS.YANITLAMA_SURECINDE:
        return {
          backgroundColor: "#FFFFFF",
          color: "#000000",
          border: `1.5px solid #d1d5db`,
          hoverBackground: "#f9fafb",
        };
      default:
        return {
          backgroundColor: "transparent",
          color: "inherit",
          border: "none",
          hoverBackground: "transparent",
        };
    }
  };

  const badgeStyle = getBadgeStyle();
  const isCritical =
    alarmValue === SLA_ALARM_STATUS.KRITIK || alarmValue === SLA_ALARM_STATUS.ZAMANI_GECMIS;
  const badgeClassName = isCritical ? "sla-badge sla-badge-critical" : "sla-badge";

  return (
    <span
      className={badgeClassName}
      style={{
        backgroundColor: badgeStyle.backgroundColor,
        color: badgeStyle.color,
        border: badgeStyle.border,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = badgeStyle.hoverBackground;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = badgeStyle.backgroundColor;
      }}
    >
      {alarmValue}
    </span>
  );
};

/**
 * Body template for Kalan_Duzeltme_Suresi column
 */
export const kalanDuzeltmeSuresiBodyTemplate = (rowData: SlaMonitoringRow): React.ReactElement => {
  const value = rowData.Kalan_Duzeltme_Suresi;
  const alarmStatus = rowData.Duzeltme_Alarmi;

  if (!value || value === EMPTY_STRING_PLACEHOLDER) {
    return <span>{value || EMPTY_STRING_PLACEHOLDER}</span>;
  }

  // Check if the value is negative
  const isNegative =
    value.trim().startsWith("-") ||
    (value.match(/-?\d+/) && parseFloat(value.replace(/[^\d.-]/g, "")) < 0);

  // Priority 1: If negative, show in red
  if (isNegative) {
    return (
      <span style={{ color: COLORS.dangerDark, fontWeight: 600 }}>
        {value}
      </span>
    );
  }

  // Priority 2: Color based on alarm status
  if (alarmStatus === SLA_ALARM_STATUS.ZAMANI_VAR) {
    return (
      <span style={{ color: COLORS.successDark, fontWeight: 600 }}>
        {value}
      </span>
    );
  }

  if (alarmStatus === SLA_ALARM_STATUS.KRITIK) {
    return (
      <span style={{ color: COLORS.warningDark, fontWeight: 600 }}>
        {value}
      </span>
    );
  }

  if (alarmStatus === SLA_ALARM_STATUS.BEKLEMEDE) {
    return (
      <span style={{ color: COLORS.bluegray_800, fontWeight: 600 }}>
        {value}
      </span>
    );
  }

  return <span>{value}</span>;
};

/**
 * Body template for Durum column
 */
export const durumBodyTemplate = (rowData: SlaMonitoringRow): React.ReactElement => {
  const durum = rowData.Durum;

  if (!durum || durum === EMPTY_STRING_PLACEHOLDER) {
    return <span>{durum || EMPTY_STRING_PLACEHOLDER}</span>;
  }

  const getDurumColor = (status: string): string => {
    const normalizedStatus = status.trim().toUpperCase();

    // Yeşil (success)
    if (normalizedStatus === "YANITLANDI" || normalizedStatus === "EK SÜRE TALEBİ ONAYLANDI") {
      return COLORS.successDark || "#22c55e";
    }

    // Turuncu (warning)
    if (
      normalizedStatus === "YEDEK PARÇA GEREKİYOR" ||
      normalizedStatus === "EK HİZMET GEREKTİRİR" ||
      normalizedStatus === "BİRİME YÖNLENDİRİLDİ"
    ) {
      return COLORS.warningDark || "#f59e0b";
    }

    // Kırmızı (danger)
    if (
      normalizedStatus === "EK22 ONAYLANMADI" ||
      normalizedStatus === "EK SÜRE ONAYLANMADI" ||
      normalizedStatus === "İPTAL TALEBİ ONAYLANMADI"
    ) {
      return COLORS.dangerDark || "#ef4444";
    }

    // Mavi (info)
    if (normalizedStatus === "EK22 TALEBİ" || normalizedStatus === "İPTAL TALEBİ") {
      return "#3b82f6";
    }

    // Gri (secondary)
    if (normalizedStatus === "TALEP SAHİBİ İPTALİ") {
      return COLORS.bluegray_800 || "#6b7280";
    }

    return "transparent";
  };

  const dotColor = getDurumColor(durum);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      {dotColor !== "transparent" && (
        <span
          style={{
            display: "inline-block",
            width: "10px",
            height: "10px",
            borderRadius: "50%",
            backgroundColor: dotColor,
            flexShrink: 0,
          }}
        />
      )}
      <span>{durum}</span>
    </div>
  );
};

