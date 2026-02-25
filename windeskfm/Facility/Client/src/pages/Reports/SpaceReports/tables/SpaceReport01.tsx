import React, { useState, useEffect, useMemo } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import axios from "axios";
import { t } from "i18next";
import { useAppSelector } from "@/app/hook";

import { ReportTable } from "../../../../components/ReportTable/ReportTable";
import { SPACE_REPORTS } from "@/graphql/queries/hasura/spaceReports.queries.general";
import { useBrdg_Facility_StructureLazyQuery } from "@/graphql/queries/hasura/spaceReports.queries.general.hooks";
import { useLazyParams } from "@/hooks/useLazyParams";

export const SpaceReport01 = () => {
  const { lazyParams, setLazyParams } = useLazyParams();

  const workspaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);
  const { httpHeaders } = useAppSelector((state) => state.auth);

  const [getSpaceData, { data: spaceData, loading: spaceLoading, error: spaceError }] =
    useBrdg_Facility_StructureLazyQuery();

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Bina: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Blok: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kat: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Alan: { value: null, matchMode: FilterMatchMode.CONTAINS },
    AlanKodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    MimariKod: { value: null, matchMode: FilterMatchMode.CONTAINS },
    MimariIsim: { value: null, matchMode: FilterMatchMode.CONTAINS },
    NetAlan: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Oncelik: { value: null, matchMode: FilterMatchMode.CONTAINS },
    OmniClass13: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Durum: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Aciklama: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Telefon: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  // Build where clause based on filters
  // Note: GraphQL field names are different from table field names
  const whereClause = useMemo(() => {
    const where: any = {};
    
    // Helper function to add filter for a field
    const addFilter = (graphqlFieldName: string, filter: any) => {
      if (
        filter &&
        "value" in filter &&
        filter.value !== null &&
        String(filter.value).trim() !== ""
      ) {
        const filterValue = String(filter.value).trim();
        where[graphqlFieldName] = {
          i_like: `%${filterValue}%`,
        };
      }
    };

    // Map table field names to GraphQL field names
    addFilter("Building_Name", filters.Bina);
    addFilter("Block_Name", filters.Blok);
    addFilter("Floor_Name", filters.Kat);
    addFilter("Space_Name", filters.Alan);
    addFilter("Space_Code", filters.AlanKodu);
    addFilter("Space_ArchitecturalCode", filters.MimariKod);
    addFilter("Space_ArchitecturalName", filters.MimariIsim);
    addFilter("Net_Area", filters.NetAlan);
    addFilter("Space_Priority", filters.Oncelik);
    addFilter("Space_OmniClass13", filters.OmniClass13);
    addFilter("Space_Status", filters.Durum);
    addFilter("Space_Description", filters.Aciklama);
    addFilter("Space_PhoneNumbers", filters.Telefon);

    return where;
  }, [
    filters.Bina,
    filters.Blok,
    filters.Kat,
    filters.Alan,
    filters.AlanKodu,
    filters.MimariKod,
    filters.MimariIsim,
    filters.NetAlan,
    filters.Oncelik,
    filters.OmniClass13,
    filters.Durum,
    filters.Aciklama,
    filters.Telefon,
  ]);

  useEffect(() => {
    getSpaceData({
      variables: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        where: whereClause,
      },
    });
  }, [lazyParams.rows, lazyParams.first, whereClause, getSpaceData]);

  const data = useMemo(() => {
    if (!spaceData?.brdg_Facility_Structure) return [];
    return spaceData.brdg_Facility_Structure.map((item) => ({
      Bina: item.Building_Name || "-",
      Blok: item.Block_Name || "-",
      Kat: item.Floor_Name || "-",
      Alan: item.Space_Name || "-",
      AlanKodu: item.Space_Code || "-",
      MimariKod: item.Space_ArchitecturalCode || "-",
      MimariIsim: item.Space_ArchitecturalName || "-",
      NetAlan: item.Net_Area || "-",
      Oncelik: item.Space_Priority || "-",
      OmniClass13: item.Space_OmniClass13 || "-",
      Durum: item.Space_Status || "-",
      Aciklama: item.Space_Description || "-",
      Telefon: item.Space_PhoneNumbers || "-",
    }));
  }, [spaceData]);

  // Export configuration for async server-side export
  // Get GraphQL query as string
  const exportGraphqlQuery = useMemo(() => {
    let queryString = "";
    if (SPACE_REPORTS.loc?.source?.body) {
      queryString = SPACE_REPORTS.loc.source.body;
    } else {
      // Fallback: construct query manually
      queryString = `
query Brdg_Facility_Structure($where: brdg_Facility_Structure_bool_exp, $limit: Int, $offset: Int) {
  brdg_Facility_Structure(where: $where, limit: $limit, offset: $offset) {
    Space_Code
    Space_Name
    Space_ArchitecturalCode
    Space_ArchitecturalName
    Building_Name
    Block_Name
    Floor_Name
    Net_Area
    Space_Priority
    Space_OmniClass13
    Space_Status
    Space_Description
    Space_PhoneNumbers
  }
  brdg_Facility_Structure_aggregate {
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

  const exportGraphqlVariables = useMemo(() => ({
    limit: 1000000,
    offset: 0,
    where: whereClause,
  }), [whereClause]);

  // Create API client for export requests (JSON response for export-queue)
  const exportApiClient = useMemo(() => ({
    post: async (url: string, body: any) => {
      const response = await axios.post(url, body, {
        headers: {
          ...httpHeaders,
          ...(workspaceId && { workSpaceId: `${workspaceId}` }),
          "Content-Type": "application/json",
        },
      });
      return response.data;
    },
  }), [httpHeaders, workspaceId]);

  const onPageChange = (event: any) => {
    setLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const columns = [
    { field: "AlanKodu", header: t("Space Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Alan", header: t("Space Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "MimariKod", header: t("Architectural Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "MimariIsim", header: t("Architectural Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Bina", header: t("Building"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Blok", header: t("Block"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Kat", header: t("Floor"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "NetAlan", header: t("Net Area"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Oncelik", header: t("Priority"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "OmniClass13", header: t("Category"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Durum", header: t("Status"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Aciklama", header: t("Description"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Telefon", header: t("Phone Number"), filterPlaceholder: t("Search"), filter: true, sortable: true },
  ];

  return (
    <ReportTable
      title={t("Space List")}
      data={data}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      totalRecords={spaceData?.brdg_Facility_Structure_aggregate.aggregate?.count || 0}
      first={lazyParams.first}
      onPageChange={onPageChange}
      loading={spaceLoading}
      storageKey="SpaceReport01_visibleColumns"
      exportGraphqlQuery={exportGraphqlQuery}
      exportGraphqlVariables={exportGraphqlVariables}
      exportApiClient={exportApiClient}
    />
  );
};
export default SpaceReport01;
