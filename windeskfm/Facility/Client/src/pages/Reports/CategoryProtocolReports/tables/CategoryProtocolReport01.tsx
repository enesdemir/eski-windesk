import React, { useEffect, useMemo, useState } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import { useTranslation } from "react-i18next";
import axios from "axios";
import { useAppSelector } from "@/app/hook";

import { ReportTable } from "../../../../components/ReportTable/ReportTable";
import type { ReportColumn } from "../../../../components/ReportTable/types";
import { useAnalytical_Dashboard_Category_ProtocolLazyQuery } from "@/graphql/queries/hasura/categoryProtocolReports.queries.general.hooks";
import { CATEGORY_PROTOCOL_REPORTS } from "@/graphql/queries/hasura/categoryProtocolReports.queries.general";
import type { Analytical_Dashboard_Category_Protocol } from "@/graphql/types/hasura.types.d";
import { useLazyParams } from "@/hooks/useLazyParams";
import env from "@env";

export const CategoryProtocolReport01 = () => {
  const { lazyParams, setLazyParams } = useLazyParams();
  const { t } = useTranslation(["common"]);
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const workSpaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);

  const [getCategoryProtocolData, { data: categoryProtocolData, loading: categoryProtocolLoading }] =
    useAnalytical_Dashboard_Category_ProtocolLazyQuery();

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Kategori_Protokolu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Performans_Parametresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Performans_Parametre_Aciklamasi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hizmet: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hizmet_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Windeskfm_Mym_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Konu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olay: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Onem_Derecesi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HYS_Sinif: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HDS_Sinif: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Yanitlama: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Duzeltme: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Yanitlama_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Duzeltme_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HE_Sinif: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HE_Orani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HYS_Orani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HDS_Orani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HE_Hata_Puani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HYS_Hata_Puani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HDS_Hata_Puani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Y: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HDK: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Alan_Tipi: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  type ProtocolRow = {
    Kategori_Protokolu: string;
    Performans_Parametresi: string;
    Performans_Parametre_Aciklamasi: string;
    Hizmet_Kodu: string;
    Hizmet: string;
    Windeskfm_Mym_Kodu: string;
    Konu: string;
    Olay: string;
    Onem_Derecesi: string;
    HYS_Sinif: string;
    HDS_Sinif: string;
    Hedef_Yanitlama: string;
    Hedef_Duzeltme: string;
    Hedef_Yanitlama_Suresi: string;
    Hedef_Duzeltme_Suresi: string;
    HE_Sinif: string;
    HE_Orani: string;
    HYS_Orani: string;
    HDS_Orani: string;
    HE_Hata_Puani: string;
    HYS_Hata_Puani: string;
    HDS_Hata_Puani: string;
    Y: string;
    HDK: string;
    Alan_Tipi: string;
  };

  // Build where clause based on filters
  const whereClause = useMemo(() => {
    const where: Record<string, { i_like: string }> = {};

    Object.entries(filters).forEach(([fieldName, filter]) => {
      if (
        filter &&
        typeof filter === "object" &&
        "value" in filter &&
        filter.value !== null &&
        String(filter.value).trim() !== ""
      ) {
        const filterValue = String(filter.value).trim();
        where[fieldName] = { i_like: `%${filterValue}%` };
      }
    });

    return where;
  }, [filters]);

  const mapRow = (item: Analytical_Dashboard_Category_Protocol): ProtocolRow => ({
    Kategori_Protokolu: item.Kategori_Protokolu || "-",
    Performans_Parametresi: item.Performans_Parametresi || "-",
    Performans_Parametre_Aciklamasi: item.Performans_Parametre_Aciklamasi || "-",
    Hizmet_Kodu: item.Hizmet_Kodu || "-",
    Hizmet: item.Hizmet || "-",
    Windeskfm_Mym_Kodu: item.Windeskfm_Mym_Kodu || "-",
    Konu: item.Konu || "-",
    Olay: item.Olay || "-",
    Onem_Derecesi: item.Onem_Derecesi || "-",
    HYS_Sinif: item.HYS_Sinif || "-",
    HDS_Sinif: item.HDS_Sinif || "-",
    Hedef_Yanitlama: item.Hedef_Yanitlama || "-",
    Hedef_Duzeltme: item.Hedef_Duzeltme || "-",
    Hedef_Yanitlama_Suresi: item.Hedef_Yanitlama_Suresi || "-",
    Hedef_Duzeltme_Suresi: item.Hedef_Duzeltme_Suresi || "-",
    HE_Sinif: item.HE_Sinif || "-",
    HE_Orani: item.HE_Orani || "-",
    HYS_Orani: item.HYS_Orani || "-",
    HDS_Orani: item.HDS_Orani || "-",
    HE_Hata_Puani: item.HE_Hata_Puani || "-",
    HYS_Hata_Puani: item.HYS_Hata_Puani || "-",
    HDS_Hata_Puani: item.HDS_Hata_Puani || "-",
    Y: item.Y || "-",
    HDK: item.HDK || "-",
    Alan_Tipi: (item as any).Alan_Tipi || "-",
  });

  useEffect(() => {
    getCategoryProtocolData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
        analyticalDashboardCategoryProtocolAggregateWhere2: whereClause,
      } as any,
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getCategoryProtocolData]);

  const data = useMemo(() => {
    if (!categoryProtocolData?.analytical_Dashboard_Category_Protocol) return [];
    return categoryProtocolData.analytical_Dashboard_Category_Protocol.map(mapRow);
  }, [categoryProtocolData]);

  const columns: ReportColumn<ProtocolRow>[] = [
    { field: "Kategori_Protokolu", header: t("Category Protocol"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Performans_Parametresi", header: t("Performance Parameter"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Performans_Parametre_Aciklamasi", header: t("Performance Parameter Description"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hizmet_Kodu", header: t("Service Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hizmet", header: t("Service"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Konu", header: t("Subject"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Windeskfm_Mym_Kodu", header: t("Windeskfm Mym Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Olay", header: t("Case"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Onem_Derecesi", header: t("Priority Level"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "HYS_Sinif", header: t("HYS Class"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "HDS_Sinif", header: t("HDS Class"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hedef_Yanitlama", header: t("Target Response"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hedef_Duzeltme", header: t("Target Correction"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hedef_Yanitlama_Suresi", header: t("Target Response Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hedef_Duzeltme_Suresi", header: t("Target Correction Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "HE_Sinif", header: t("HE Class"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "HE_Orani", header: t("HE Ratio"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "HYS_Orani", header: t("HYS Ratio"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "HDS_Orani", header: t("HDS Ratio"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "HE_Hata_Puani", header: t("HE Error Score"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "HYS_Hata_Puani", header: t("HYS Error Score"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "HDS_Hata_Puani", header: t("HDS Error Score"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Y", header: t("Y"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "HDK", header: t("HDK"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Alan_Tipi", header: t("Area Type"), filterPlaceholder: t("Search"), filter: true, sortable: true },
  ];

  // Default visible columns: exclude HE_Orani, Performans_Parametre_Aciklamasi, HYS_Orani, HDS_Orani, HE_Hata_Puani, HYS_Hata_Puani, HDS_Hata_Puani, Y, HDK, Windeskfm_Mym_Kodu, include Alan_Tipi
  const initialVisibleColumns = useMemo(() => {
    // Filter out excluded columns and Alan_Tipi (we'll add it at the end)
    const excludedFields = [
      "HE_Orani",
      "Performans_Parametre_Aciklamasi",
      "HYS_Orani",
      "HDS_Orani",
      "HE_Hata_Puani",
      "HYS_Hata_Puani",
      "HDS_Hata_Puani",
      "Y",
      "HDK",
      "Windeskfm_Mym_Kodu",
      "Alan_Tipi",
    ];
    const filteredColumns = columns.filter(
      (col) => !excludedFields.includes(col.field as string)
    );
    // Add Alan_Tipi at the end if it exists
    const alanTipiColumn = columns.find((col) => col.field === "Alan_Tipi");
    if (alanTipiColumn) {
      return [...filteredColumns, alanTipiColumn];
    }
    return filteredColumns;
  }, [columns]);

  const onPageChange = (event: any) => {
    setLazyParams((prev: any) => ({
      ...prev,
      first: event.first,
      rows: event.rows,
      page: event.page,
    }));
  };

  // Export configuration for async server-side export
  
  // Get GraphQL query as string
  const exportGraphqlQuery = useMemo(() => {
    // Extract query string from gql tag and remove @api directive
    let queryString = "";
    if (CATEGORY_PROTOCOL_REPORTS.loc?.source?.body) {
      queryString = CATEGORY_PROTOCOL_REPORTS.loc.source.body;
    } else {
      // Fallback: construct query manually
      queryString = `
query Analytical_Dashboard_Category_Protocol(
  $limit: Int
  $offset: Int
  $where: analytical_Dashboard_Category_Protocol_bool_exp
  $analyticalDashboardCategoryProtocolAggregateWhere2: analytical_Dashboard_Category_Protocol_bool_exp
) {
  analytical_Dashboard_Category_Protocol(limit: $limit, offset: $offset, where: $where) {
    Kategori_Protokolu
    Performans_Parametresi
    Performans_Parametre_Aciklamasi
    Hizmet_Kodu
    Hizmet
    Konu
    Olay
    Onem_Derecesi
    HYS_Sinif
    HDS_Sinif
    Hedef_Yanitlama
    Hedef_Duzeltme
    HE_Orani
    HYS_Orani
    HDS_Orani
    HE_Hata_Puani
    HYS_Hata_Puani
    HDS_Hata_Puani
    Y
    HDK
    Hedef_Yanitlama_Suresi
    Hedef_Duzeltme_Suresi
    HE_Sinif
    Alan_Tipi
    Windeskfm_Mym_Kodu
  }
  analytical_Dashboard_Category_Protocol_aggregate(where: $analyticalDashboardCategoryProtocolAggregateWhere2) {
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
  }, []);
  
  const exportGraphqlVariables = useMemo(() => {
    const vars: any = {
      limit: 1000000,
      offset: 0,
      where: whereClause,
      analyticalDashboardCategoryProtocolAggregateWhere2: whereClause,
    };
    
    return vars;
  }, [whereClause]);

  // Create API client for export requests (JSON response for export-queue)
  const exportApiClient = useMemo(() => ({
    post: async (url: string, body: any) => {
      const response = await axios.post(url, body, {
        headers: {
          ...httpHeaders,
          ...(workSpaceId && { workSpaceId: `${workSpaceId}` }),
          "Content-Type": "application/json",
        },
      });
      return response.data;
    },
  }), [httpHeaders, workSpaceId]);

  return (
    <ReportTable
      title={t("Category Protocol Report")}
      data={data}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      totalRecords={(categoryProtocolData as any)?.analytical_Dashboard_Category_Protocol_aggregate?.aggregate?.count || 0}
      first={lazyParams.first}
      onPageChange={onPageChange}
      loading={categoryProtocolLoading}
      storageKey="CategoryProtocolReport01_visibleColumns"
      initialVisibleColumns={initialVisibleColumns}
      exportGraphqlQuery={exportGraphqlQuery}
      exportGraphqlVariables={exportGraphqlVariables}
      exportApiClient={exportApiClient}
    />
  );
};
export default CategoryProtocolReport01;

