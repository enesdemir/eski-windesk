import React, { useState, useMemo, useCallback, useEffect } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import { Calendar } from "primereact/calendar";
import axios from "axios";
import { t } from "i18next";
import { useAppSelector } from "@/app/hook";
import { print } from "graphql/language/printer";

import { ReportTable } from "../../../../components/ReportTable/ReportTable";
import { PENALIZED_REQUESTS_REPORT_REPORTS } from "@/graphql/queries/hasura/penalizedRequestsReportReports.queries.general";
import { useAnalytical_Cezali_TaleplerQuery } from "@/graphql/queries/hasura/penalizedRequestsReportReports.queries.general.hooks";
import { useLazyParams } from "@/hooks/useLazyParams";
import { createDateBodyTemplate } from "@/utils/dateFormat.utils";

export const PenalizedRequestsReport01 = () => {
  const { lazyParams, setLazyParams } = useLazyParams();
  const workspaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);

  // Selected date range for Olusturma_Zamani filtering
  const [selectedDateRange, setSelectedDateRange] = useState<Date[] | null>(null);

  // Initialize filters for all fields that can be filtered
  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Talep_No: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hizmet_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hizmet: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Konu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Durum: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Adi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Sinifi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Okutulan_Mahal_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kesinlesen_Ceza_Tutari: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kesinti_Orani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kesinti_Turu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olusturma_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Aciklama: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Bildiren_Kisi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Bildiren_Kisi_Pid: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Bina: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Blok: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kat: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Cozen_Kullanici: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Cozen_Kullanici_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Cozulme_Tarihi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Duzeltme_Periyodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Envanter_Adi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Envanter_RFID: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Gerceklesen_Duzeltme_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Gerceklesen_Yanitlama_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HDS: { value: null, matchMode: FilterMatchMode.CONTAINS },
    HYS: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hata_Puani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Duzeltme_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Duzeltme_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Yanitlama_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Yanitlama_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Itiraz_Tarihi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kategori_Protokolu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kaynak: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kok_Neden: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kok_Neden_Aciklamasi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olay: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olay_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olusturan_Kisi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Onay_Verilen_Tarih: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Onem_Derecesi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Performans_Parametresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Randevu_Durumu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Randevu_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Talep_Edilen_Ek_Sure: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Talep_Edilen_Onayli_Sure: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Task_Id: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Toplam_Sure: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Yanitlama_Periyodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Yanitlama_Tarihi: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  // Helper function to format date range for Hasura query
  const formatDateRange = (dateRange: Date[] | null): { _gt?: string } | undefined => {
    if (!dateRange || !Array.isArray(dateRange) || dateRange.length === 0) {
      return undefined;
    }

    const [startDate] = dateRange;
    if (!startDate) {
      return undefined;
    }

    // Validate date
    const date = new Date(startDate);
    if (isNaN(date.getTime())) {
      return undefined;
    }

    // Format date: YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const formattedDate = `${year}-${month}-${day}`;

    return {
      _gt: formattedDate,
    };
  };

  // Build where clause based on filters
  // addFilter: Kullanıcının filtre input'larına girdiği değerleri GraphQL where clause'una dönüştürür
  // i_like operatörü ile case-insensitive (büyük/küçük harf duyarsız) arama yapar
  const whereClause = useMemo(() => {
    const where: any = {};
    
    const addFilter = (fieldName: string, filter: any) => {
      if (
        filter &&
        "value" in filter &&
        filter.value !== null &&
        String(filter.value).trim() !== ""
      ) {
        const filterValue = String(filter.value).trim();
        where[fieldName] = {
          i_like: `%${filterValue}%`,
        };
      }
    };

    // Handle Olusturma_Zamani filter with date range
    try {
      const dateRangeFilter = formatDateRange(selectedDateRange);
      if (dateRangeFilter) {
        where.Olusturma_Zamani = dateRangeFilter;
      } else {
        // Only add text filter if date range is not selected
        addFilter("Olusturma_Zamani", filters.Olusturma_Zamani);
      }
    } catch (error) {
      console.error("Error formatting date range:", error);
      // Continue with text filter if date is invalid
      addFilter("Olusturma_Zamani", filters.Olusturma_Zamani);
    }

    // Tüm filter'ları dinamik olarak ekle (filters state'indeki tüm key'ler için)
    // Skip Olusturma_Zamani as it's handled above
    Object.keys(filters).forEach((fieldName) => {
      if (fieldName !== "Olusturma_Zamani") {
        addFilter(fieldName, filters[fieldName as keyof typeof filters]);
      }
    });

    return where;
  }, [filters, selectedDateRange]);

  const queryVariables = useMemo(() => {
    // Use empty object instead of undefined for where clauses
    const where = Object.keys(whereClause).length > 0 ? whereClause : {};
    
    // Only use orderBy if sortField is set and it's not 'createdAt' (which doesn't exist in this table)
    // Valid fields for this table - all fields that exist in the GraphQL query
    const validSortFields = [
      'Talep_No', 'Hizmet_Kodu', 'Hizmet', 'Konu', 'Durum', 'Mahal_Adi', 'Mahal_Kodu', 'Mahal_Sinifi', 
      'Okutulan_Mahal_Kodu', 'Kesinlesen_Ceza_Tutari', 'Kesinti_Orani', 'Kesinti_Turu', 'Olusturma_Zamani',
      'Aciklama', 'Bildiren_Kisi', 'Bildiren_Kisi_Pid', 'Bina', 'Blok', 'Kat', 'Cozen_Kullanici', 
      'Cozen_Kullanici_Kodu', 'Cozulme_Tarihi', 'Duzeltme_Periyodu', 'Envanter_Adi', 'Envanter_RFID',
      'Gerceklesen_Duzeltme_Suresi', 'Gerceklesen_Yanitlama_Suresi', 'HDS', 'HYS', 'Hata_Puani',
      'Hedef_Duzeltme_Suresi', 'Hedef_Duzeltme_Zamani', 'Hedef_Yanitlama_Suresi', 'Hedef_Yanitlama_Zamani',
      'Itiraz_Tarihi', 'Kategori_Protokolu', 'Kaynak', 'Kok_Neden', 'Kok_Neden_Aciklamasi', 'Olay',
      'Olay_Code', 'Olusturan_Kisi', 'Onay_Verilen_Tarih', 'Onem_Derecesi', 'Performans_Parametresi',
      'Randevu_Durumu', 'Randevu_Zamani', 'Talep_Edilen_Ek_Sure', 'Talep_Edilen_Onayli_Sure', 'Task_Id',
      'Toplam_Sure', 'Yanitlama_Periyodu', 'Yanitlama_Tarihi'
    ];
    const orderBy = lazyParams.sortField && 
                    lazyParams.sortField !== 'createdAt' && 
                    validSortFields.includes(lazyParams.sortField)
      ? [{ [lazyParams.sortField]: lazyParams.sortOrder === 1 ? "asc" : "desc" }]
      : undefined;
    
    const vars = {
      limit: lazyParams.rows || 10,
      offset: lazyParams.first || 0,
      orderBy: orderBy,
      where: where,
      // Aggregate query should only have where clause, not limit/offset/orderBy
      analyticalCezaliTaleplerAggregateLimit2: undefined,
      analyticalCezaliTaleplerAggregateOffset2: undefined,
      analyticalCezaliTaleplerAggregateOrderBy2: undefined,
      analyticalCezaliTaleplerAggregateWhere2: where,
    };
    console.log("PenalizedRequestsReport01 Query Variables:", JSON.stringify(vars, null, 2));
    console.log("PenalizedRequestsReport01 whereClause:", whereClause);
    console.log("PenalizedRequestsReport01 lazyParams:", lazyParams);
    return vars;
  }, [lazyParams, whereClause]);

  const {
    data,
    loading,
    error,
  } = useAnalytical_Cezali_TaleplerQuery({
    variables: queryVariables,
    fetchPolicy: "network-only",
    notifyOnNetworkStatusChange: true,
  });

  // Debug logging
  React.useEffect(() => {
    console.log("PenalizedRequestsReport01 Query State:", {
      loading,
      hasData: !!data,
      hasError: !!error,
      dataKeys: data ? Object.keys(data) : [],
    });
    if (error) {
      console.error("PenalizedRequestsReport01 Query Error:", error);
      console.error("PenalizedRequestsReport01 Query Error Details:", {
        message: error.message,
        graphQLErrors: error.graphQLErrors,
        networkError: error.networkError,
      });
    }
    if (data) {
      console.log("PenalizedRequestsReport01 Query Data:", data);
      console.log("PenalizedRequestsReport01 analytical_Cezali_Talepler:", data.analytical_Cezali_Talepler);
      console.log("PenalizedRequestsReport01 aggregate:", data.analytical_Cezali_Talepler_aggregate);
    }
  }, [error, data, loading]);

  const reportData = data?.analytical_Cezali_Talepler || [];
  const totalRecords = data?.analytical_Cezali_Talepler_aggregate?.aggregate?.count || 0;

  // Clear selected date range when manual filter is changed
  useEffect(() => {
    const olusturmaZamaniFilter = filters.Olusturma_Zamani;
    if (
      olusturmaZamaniFilter &&
      typeof olusturmaZamaniFilter === "object" &&
      "value" in olusturmaZamaniFilter &&
      olusturmaZamaniFilter.value !== null &&
      String(olusturmaZamaniFilter.value).trim() !== "" &&
      selectedDateRange !== null
    ) {
      setSelectedDateRange(null);
    }
  }, [filters.Olusturma_Zamani, selectedDateRange]);

  // Filter element for Olusturma_Zamani with calendar
  const olusturmaZamaniFilterElement = useCallback(
    ({
      field,
      currentValue,
      applyFilter,
    }: {
      field: string;
      currentValue: unknown;
      applyFilter: (field: string, value: unknown) => void;
    }) => {
      return (
        <Calendar
          value={selectedDateRange}
          onChange={(e) => {
            const dateRange = e.value as Date[] | null;
            setSelectedDateRange(dateRange);
            setFilters((prev) => ({
              ...prev,
              Olusturma_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
            }));
            setLazyParams((prev) => ({ ...prev, first: 0 }));
          }}
          selectionMode="range"
          dateFormat="dd/mm/yy"
          showIcon
          placeholder={t("Select date range")}
          locale={language}
          style={{ width: "100%" }}
          showButtonBar
          readOnlyInput
        />
      );
    },
    [selectedDateRange, language, setLazyParams]
  );

  const columns = [
    { field: "Talep_No", header: t("Talep No"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Hizmet_Kodu", header: t("Hizmet Kodu"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Hizmet", header: t("Hizmet"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Konu", header: t("Konu"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Durum", header: t("Durum"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Mahal_Adi", header: t("Mahal Adı"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Mahal_Kodu", header: t("Mahal Kodu"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Mahal_Sinifi", header: t("Mahal Sınıfı"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Okutulan_Mahal_Kodu", header: t("Okutulan Mahal Kodu"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Kesinlesen_Ceza_Tutari", header: t("Kesinleşen Ceza Tutarı"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Kesinti_Orani", header: t("Kesinti Oranı"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Kesinti_Turu", header: t("Kesinti Türü"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { 
      field: "Olusturma_Zamani", 
      header: t("Oluşturma Zamanı"), 
      filter: true, 
      filterPlaceholder: t("Select date range"), 
      sortable: true,
      body: createDateBodyTemplate<Record<string, any>>("Olusturma_Zamani"),
      filterElement: olusturmaZamaniFilterElement,
    },
    { field: "Aciklama", header: t("Açıklama"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Bildiren_Kisi", header: t("Bildiren Kişi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Bildiren_Kisi_Pid", header: t("Bildiren Kişi PID"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Bina", header: t("Bina"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Blok", header: t("Blok"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Kat", header: t("Kat"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Cozen_Kullanici", header: t("Çözen Kullanıcı"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Cozen_Kullanici_Kodu", header: t("Çözen Kullanıcı Kodu"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Cozulme_Tarihi", header: t("Çözülme Tarihi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Duzeltme_Periyodu", header: t("Düzeltme Periyodu"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Envanter_Adi", header: t("Envanter Adı"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Envanter_RFID", header: t("Envanter RFID"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Gerceklesen_Duzeltme_Suresi", header: t("Gerçekleşen Düzeltme Süresi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Gerceklesen_Yanitlama_Suresi", header: t("Gerçekleşen Yanıtlama Süresi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "HDS", header: t("HDS"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "HYS", header: t("HYS"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Hata_Puani", header: t("Hata Puanı"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Hedef_Duzeltme_Suresi", header: t("Hedef Düzeltme Süresi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Hedef_Duzeltme_Zamani", header: t("Hedef Düzeltme Zamanı"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Hedef_Yanitlama_Suresi", header: t("Hedef Yanıtlama Süresi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Hedef_Yanitlama_Zamani", header: t("Hedef Yanıtlama Zamanı"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Itiraz_Tarihi", header: t("İtiraz Tarihi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Kategori_Protokolu", header: t("Kategori Protokolu"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Kaynak", header: t("Kaynak"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Kok_Neden", header: t("Kök Neden"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Kok_Neden_Aciklamasi", header: t("Kök Neden Açıklaması"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Olay", header: t("Olay"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Olay_Code", header: t("Olay Code"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Olusturan_Kisi", header: t("Oluşturan Kişi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Onay_Verilen_Tarih", header: t("Onay Verilen Tarih"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Onem_Derecesi", header: t("Önem Derecesi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Performans_Parametresi", header: t("Performans Parametresi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Randevu_Durumu", header: t("Randevu Durumu"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Randevu_Zamani", header: t("Randevu Zamanı"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Talep_Edilen_Ek_Sure", header: t("Talep Edilen Ek Süre"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Talep_Edilen_Onayli_Sure", header: t("Talep Edilen Onaylı Süre"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Task_Id", header: t("Task Id"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Toplam_Sure", header: t("Toplam Süre"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Yanitlama_Periyodu", header: t("Yanıtlama Periyodu"), filter: true, filterPlaceholder: t("Search"), sortable: true },
    { field: "Yanitlama_Tarihi", header: t("Yanıtlama Tarihi"), filter: true, filterPlaceholder: t("Search"), sortable: true },
  ];

  const onPageChange = (event: any) => {
    setLazyParams({
      ...lazyParams,
      first: event.first,
      rows: event.rows,
    });
  };

  // Export configuration for async server-side export
  // Get GraphQL query as string
  const exportGraphqlQuery = useMemo(() => {
    // Convert the gql document to a string programmatically using print
    // This ensures the exported query is always in sync with the original query
    let queryString = print(PENALIZED_REQUESTS_REPORT_REPORTS);
    
    // Remove @api directive if present (backend doesn't need it)
    // Remove @api(name: generalHasura) or any @api directive completely
    queryString = queryString
      .replace(/@api\s*\([^)]*\)/g, "") // Remove @api(...) including @api(name: generalHasura)
      .replace(/\s+/g, " ") // Normalize whitespace
      .trim();
    
    return queryString;
  }, []);

  const exportGraphqlVariables = useMemo(() => {
    const where = Object.keys(whereClause).length > 0 ? whereClause : {};
    const vars: any = {
      limit: 1000000,
      offset: 0,
      where: where,
      analyticalCezaliTaleplerAggregateLimit2: undefined,
      analyticalCezaliTaleplerAggregateOffset2: undefined,
      analyticalCezaliTaleplerAggregateOrderBy2: undefined,
      analyticalCezaliTaleplerAggregateWhere2: where,
    };
    
    return vars;
  }, [whereClause]);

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

  return (
    <ReportTable
      data={reportData}
      columns={columns}
      title={t("Cezalı Talepler Raporu")}
      loading={loading}
      filters={filters}
      onFiltersChange={setFilters}
      totalRecords={totalRecords}
      onPageChange={onPageChange}
      first={lazyParams.first}
      rows={lazyParams.rows}
      exportGraphqlQuery={exportGraphqlQuery}
      exportGraphqlVariables={exportGraphqlVariables}
      exportApiClient={exportApiClient}
    />
  );
};
