/**
 * Custom hook to build where clause for GraphQL queries
 */

import { useMemo } from "react";
import type { DataTableFilterMeta } from "primereact/datatable";
import type { Analytical_Sla_Gozlem_Bool_Exp } from "@/graphql/types/hasura.types.d";
import { SLA_ALARM_STATUS } from "@/constants/slaAlarmStatus";
import type { WhereClauseBuilder, SlaMonitoringRow } from "../types";
import { hasFilterValue, buildArrayFilter, formatDateRange, sanitizeFilterValue } from "../helpers/filterHelpers";

interface UseWhereClauseParams {
  filters: DataTableFilterMeta;
  selectedStatus: string | null;
  selectedDurum: string[];
  selectedServis: string[];
  selectedDateRange: Date[] | null;
}

export const useWhereClause = ({
  filters,
  selectedStatus,
  selectedDurum,
  selectedServis,
  selectedDateRange,
}: UseWhereClauseParams): Analytical_Sla_Gozlem_Bool_Exp => {
  return useMemo((): Analytical_Sla_Gozlem_Bool_Exp => {
    const where: WhereClauseBuilder = {
      // Always filter out "KAPALI" alarm status
      Duzeltme_Alarmi: {
        _neq: SLA_ALARM_STATUS.KAPALI,
      },
    };

    // Helper function to add text filter for a field
    const addTextFilter = (fieldName: keyof SlaMonitoringRow, filter: DataTableFilterMeta[keyof DataTableFilterMeta] | null | undefined) => {
      if (hasFilterValue(filter) && filter.value !== null && String(filter.value).trim() !== "") {
        const sanitizedValue = sanitizeFilterValue(filter.value);
        if (sanitizedValue) {
          where[fieldName] = {
            i_like: `%${sanitizedValue}%`,
          };
        }
      }
    };

    // Add text filters for all columns
    addTextFilter("Talep_No", filters.Talep_No);
    addTextFilter("Mahal_Kodu", filters.Mahal_Kodu);
    addTextFilter("Mahal_Adi", filters.Mahal_Adi);
    addTextFilter("Hedef_Duzeltme_Suresi", filters.Hedef_Duzeltme_Suresi);
    addTextFilter("Kalan_Duzeltme_Suresi", filters.Kalan_Duzeltme_Suresi);

    // Handle Olusturma_Zamani filter with date range
    try {
      const dateRangeFilter = formatDateRange(selectedDateRange);
      if (dateRangeFilter) {
        where.Olusturma_Zamani = dateRangeFilter;
      }
    } catch (error) {
      console.error("Error formatting date range:", error);
      // Continue without date filter if date is invalid
    }

    // Handle Durum filter
    const durumFilter = buildArrayFilter(selectedDurum, filters.Durum);
    if (durumFilter) {
      where.Durum = durumFilter;
    }

    // Handle Servis filter
    const servisFilter = buildArrayFilter(selectedServis, filters.Servis);
    if (servisFilter) {
      where.Servis = servisFilter;
    }

    // Handle Duzeltme_Alarmi filter
    if (selectedStatus) {
      // If a status is selected from the status cards, use exact match
      where.Duzeltme_Alarmi = {
        _eq: selectedStatus,
      };
    } else {
      // Otherwise, check manual filter input
      const duzeltmeAlarmiFilter = filters.Duzeltme_Alarmi;
      if (
        hasFilterValue(duzeltmeAlarmiFilter) &&
        duzeltmeAlarmiFilter.value !== null &&
        String(duzeltmeAlarmiFilter.value).trim() !== ""
      ) {
        const sanitizedValue = sanitizeFilterValue(duzeltmeAlarmiFilter.value);
        if (sanitizedValue && where.Duzeltme_Alarmi) {
          where.Duzeltme_Alarmi.i_like = `%${sanitizedValue}%`;
        }
      }
    }

    return where as Analytical_Sla_Gozlem_Bool_Exp;
  }, [filters, selectedStatus, selectedDurum, selectedServis, selectedDateRange]);
};

