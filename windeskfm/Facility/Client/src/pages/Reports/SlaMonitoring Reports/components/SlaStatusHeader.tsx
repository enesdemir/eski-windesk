import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { COLORS } from "@/values/colors";
import { SLA_ALARM_STATUS } from "@/constants/slaAlarmStatus";
import styles from "./SlaStatusHeader.module.css";

interface StatusConfig {
  label: string;
  color: string;
  textColor: string;
  countTextColor: string;
  bgColor: string;
  border?: string;
  icon: string;
  statusText: string;
}

interface SlaStatusHeaderProps {
  currentDateTime: string;
  statusCounts: Record<string, number>;
  totalStatusCount: number;
  selectedStatus: string | null;
  onStatusClick: (statusLabel: string) => void;
}

/**
 * SlaStatusHeader - Displays SLA status cards with counts and percentages
 * 
 * Features:
 * - Shows current date/time
 * - Displays status counts with visual progress bars
 * - Clickable status cards for filtering
 * - Responsive design with hover effects
 */
export const SlaStatusHeader: React.FC<SlaStatusHeaderProps> = ({
  currentDateTime,
  statusCounts,
  totalStatusCount,
  selectedStatus,
  onStatusClick,
}) => {
  const { t, i18n } = useTranslation(["common"]);
  
  // Create status config with translations inside component to support language changes
  const statusConfig: StatusConfig[] = useMemo(() => [
    { 
      label: SLA_ALARM_STATUS.YANITLAMA_SURECINDE, 
      color: "#3b82f6", 
      textColor: "#FFFFFF",
      countTextColor: "#374151",
      bgColor: `#3b82f630`,
      icon: "pi pi-comments",
      statusText: t("Responding"),
    },
    { 
      label: SLA_ALARM_STATUS.ZAMANI_VAR, 
      color: COLORS.successLigth, 
      textColor: "#FFFFFF",
      countTextColor: "#374151",
      bgColor: `${COLORS.successLigth}30`,
      icon: "pi pi-check-circle",
      statusText: t("On Track"),
    },
    { 
      label: SLA_ALARM_STATUS.KRITIK, 
      color: COLORS.warningLight, 
      textColor: "#FFFFFF",
      countTextColor: "#374151",
      bgColor: `${COLORS.warningLight}30`,
      icon: "pi pi-exclamation-triangle",
      statusText: t("Attention Needed"),
    },
    { 
      label: SLA_ALARM_STATUS.ZAMANI_GECMIS, 
      color: COLORS.dangerLight, 
      textColor: "#FFFFFF",
      countTextColor: "#374151",
      bgColor: `${COLORS.dangerLight}30`,
      icon: "pi pi-exclamation-circle",
      statusText: t("Action Required"),
    },
    { 
      label: SLA_ALARM_STATUS.BEKLEMEDE, 
      color: "#6b7280", 
      textColor: "#FFFFFF",
      countTextColor: "#374151",
      bgColor: `#6b728030`,
      icon: "pi pi-pause",
      statusText: t("On Hold"),
    },
  ], [t, i18n.language]);

  return (
    <div className={styles.headerContainer}>
      {/* Header with Title and Last Update Date */}
      <div className={styles.headerRow}>
        <div className={styles.titleContainer}>
          <div className={styles.titleIcon}>
            <i className="pi pi-th-large" style={{ fontSize: "20px", color: "#3b82f6" }}></i>
          </div>
          <h1 className={styles.title}>{t("SLA Observation Report")}</h1>
        </div>
        <div className={styles.currentTimeContainer}>
          <span className={styles.currentTimeLabel}>{t("Last Update Date")}</span>
          <span className={styles.currentTimeValue}>{currentDateTime}</span>
        </div>
      </div>

      {/* Status Cards */}
      <div className={styles.statusCardContainer}>
        {statusConfig.map((status, index) => {
          const count = statusCounts[status.label] || 0;
          const isSelected = selectedStatus === status.label;
          
          // Get small icon for status indicator
          const getSmallIcon = () => {
            switch (status.label) {
              case SLA_ALARM_STATUS.ZAMANI_VAR:
                return "pi pi-chart-line";
              case SLA_ALARM_STATUS.KRITIK:
                return "pi pi-exclamation-triangle";
              case SLA_ALARM_STATUS.ZAMANI_GECMIS:
                return "pi pi-chart-line";
              case SLA_ALARM_STATUS.BEKLEMEDE:
                return "pi pi-clock";
              case SLA_ALARM_STATUS.YANITLAMA_SURECINDE:
                return "pi pi-comments";
              default:
                return status.icon;
            }
          };
          
          return (
            <div
              key={index}
              className={styles.statusCard}
              style={{
                cursor: "pointer",
                borderLeftColor: status.color,
                borderLeftWidth: "4px",
                boxShadow: isSelected ? `0 0 0 2px ${status.bgColor}, 0 4px 12px rgba(0, 0, 0, 0.12)` : "0 2px 8px rgba(0, 0, 0, 0.08)",
                transform: isSelected ? "scale(1.02)" : "scale(1)",
                transition: "all 0.2s ease",
              }}
              onClick={() => onStatusClick(status.label)}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.boxShadow = `0 0 0 2px ${status.bgColor}, 0 4px 12px rgba(0, 0, 0, 0.12)`;
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.boxShadow = "0 2px 8px rgba(0, 0, 0, 0.08)";
                }
              }}
            >
              {/* Title */}
              <div className={styles.statusTitle}>
                {status.label}
              </div>
              
              {/* Count and Large Icon Row */}
              <div className={styles.countRow}>
                {/* Count */}
                <div 
                  className={styles.statusCount}
                  style={{
                    color: status.countTextColor,
                  }}
                >
                  {count}
                </div>
                
                {/* Large Icon */}
                <div 
                  className={styles.statusLargeIcon}
                  style={{
                    backgroundColor: status.bgColor,
                    color: status.textColor,
                  }}
                >
                  <i className={status.icon}></i>
                </div>
              </div>
              
              {/* Status Indicator with Small Icon */}
              <div className={styles.statusIndicator}>
                <i 
                  className={getSmallIcon()}
                  style={{
                    color: status.color,
                    fontSize: "14px",
                    marginRight: "6px",
                  }}
                ></i>
                <span 
                  className={styles.statusText}
                  style={{
                    color: status.color,
                  }}
                >
                  {status.statusText}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

