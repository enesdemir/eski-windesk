/**
 * GraphQL query helpers
 */

import { SLA_MONITORING_REPORTS } from "@/graphql/queries/hasura/slaMonitoringReports.queries.general";

/**
 * Get GraphQL query string for export
 * Removes @api directives and normalizes whitespace
 */
export const getExportGraphqlQuery = (): string => {
  let queryString = "";

  if (SLA_MONITORING_REPORTS.loc?.source?.body) {
    queryString = SLA_MONITORING_REPORTS.loc.source.body;
  } else {
    // Fallback: construct query manually
    queryString = `
query Analytical_SLA_Gozlem($where: analytical_SLA_Gozlem_bool_exp, $limit: Int, $offset: Int) {
  analytical_SLA_Gozlem(where: $where, limit: $limit, offset: $offset) {
    Durum
    Duzeltme_Alarmi
    Hedef_Duzeltme_Suresi
    Kalan_Duzeltme_Suresi
    Kok_Neden_Aciklamasi
    Konu
    Mahal_Adi
    Mahal_Kodu
    Olay
    Olusturan_Kisi
    Olusturma_Zamani
    Servis
    Talep_No
  }
  analytical_SLA_Gozlem_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `.trim();
  }

  // Remove @api directive if present (backend doesn't need it)
  // Remove @api(name: generalHasura) or any @api directive completely
  queryString = queryString
    .replace(/@api\s*\([^)]*\)/g, "") // Remove @api(...) including @api(name: generalHasura)
    .replace(/\s+/g, " ") // Normalize whitespace
    .trim();

  return queryString;
};

