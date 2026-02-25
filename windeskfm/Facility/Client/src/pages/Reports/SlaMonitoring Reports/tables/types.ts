/**
 * Type definitions for SlaMonitoring02 component
 */

import type { DataTableFilterMeta } from "primereact/datatable";
import type { Analytical_Sla_Gozlem_Bool_Exp } from "@/graphql/types/hasura.types.d";

export interface PageChangeEvent {
  first: number;
  rows: number;
  page?: number;
  pageCount?: number;
}

export interface SlaMonitoringRow {
  Talep_No: string;
  Durum: string;
  Mahal_Kodu: string;
  Mahal_Adi: string;
  Servis: string;
  Olusturma_Zamani: string;
  Hedef_Duzeltme_Suresi: string;
  Kalan_Duzeltme_Suresi: string;
  Duzeltme_Alarmi: string;
}

export type FilterMetaEntry = DataTableFilterMeta[keyof DataTableFilterMeta];

// Type for building where clause dynamically
export type WhereClauseBuilder = Record<string, unknown> & {
  Duzeltme_Alarmi?: { _neq?: string; _eq?: string; i_like?: string };
  Durum?: { _in?: string[]; i_like?: string };
  Servis?: { _in?: string[]; i_like?: string };
  Olusturma_Zamani?: { _gt?: string };
} & Partial<Record<keyof SlaMonitoringRow, { i_like?: string }>>;

export type WhereClause = WhereClauseBuilder & Analytical_Sla_Gozlem_Bool_Exp;

