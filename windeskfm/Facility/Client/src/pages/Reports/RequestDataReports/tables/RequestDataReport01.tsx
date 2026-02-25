import React, { useState, useEffect, useMemo, useCallback, lazy } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import { Calendar } from "primereact/calendar";
import axios from "axios";
import { t } from "i18next";
import { useAppSelector } from "@/app/hook";
import env from "@env";
import { print } from "graphql/language/printer";

import { ReportTable } from "../../../../components/ReportTable/ReportTable";
import { REQUEST_DATA_REPORTS } from "@/graphql/queries/hasura/requestDataReports.queries.general";
import { useAnalytical_Talep_Veri_Seti_YetkilendirmeQuery } from "@/graphql/queries/hasura/requestAccessData.queries.general.hooks";
import { useAnalytical_Talep_Veri_SetiQuery } from "@/graphql/queries/hasura/requestDataReports.queries.general.hooks";
import { useLazyParams } from "@/hooks/useLazyParams";
import { createDateBodyTemplate } from "@/utils/dateFormat.utils";

export const RequestDataReport01 = () => {
  // const [getRequestData, { data, loading, error }] = useLazyQuery(REQUEST_DATA_REPORTS, {
  //   fetchPolicy: "network-only",
  // });
  const { lazyParams, setLazyParams } = useLazyParams();


  const auth = useAppSelector((state) => state.auth);
  const workspaceId = useAppSelector((state) => state.defaultWorkSpace.items.id);
  const { httpHeaders } = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);

  // Selected date range for Olusturma_Zamani filtering
  const [selectedDateRange, setSelectedDateRange] = useState<Date[] | null>(null);

  const {
    data: requestAccessData,
    loading: requestAccessDataLoading,
    error: requestAccessDataError,
  } = useAnalytical_Talep_Veri_Seti_YetkilendirmeQuery({
    variables: {
      where: {
        WorkSpace_Id: {
          _eq: workspaceId.toString(),
        },
        User_Name: {
          _eq: auth?.auth?.username,
        },
      },
    },
  });

  const reqGroupArr = [
    ...new Set(
      requestAccessData?.analytical_Talep_Veri_Seti_Yetkilendirme?.[0]?.Request_Group.replace(/'/g, "").split(","),
    ),
  ];

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Talep_No: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hizmet_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hizmet: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Konu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olay: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olay_Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Performans_Parametresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kategori_Protokolu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olusturma_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Randevu_Zamani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Randevu_Durumu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Yanitlama_Tarihi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Cozulme_Tarihi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Durum: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Yanitlama_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hedef_Duzeltme_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Talep_Edilen_Ek_Sure: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Onay_Verilen_Tarih: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Talep_Edilen_Onayli_Sure: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Toplam_Sure: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Gerceklesen_Yanitlama_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Gerceklesen_Duzeltme_Suresi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Yanitlama_Periyodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Duzeltme_Periyodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kesinti_Turu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kesinti_Orani: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kaynak: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Bildiren_Kisi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Olusturan_Kisi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Aciklama: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kok_Neden: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kok_Neden_Aciklamasi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Cozen_Kullanici_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Cozen_Kullanici: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Itiraz_Tarihi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Kodu: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Adi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Mahal_Sinifi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Bina: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Blok: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Kat: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Envanter_Adi: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Envanter_RFID: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Hata_Puani: { value: null, matchMode: FilterMatchMode.CONTAINS },
  });

  // Helper function to format date range for Hasura query
  const formatDateRange = (dateRange: Date[] | null): { _gte?: string; _lte?: string } | undefined => {
    if (!dateRange || !dateRange[0]) {
      return undefined;
    }

    const [startDate, endDate] = dateRange;

    const format = (d: Date) => {
      if (isNaN(d.getTime())) return undefined;
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const filter: { _gte?: string; _lte?: string } = {};

    const formattedStart = format(new Date(startDate));
    if (formattedStart) {
      filter._gte = formattedStart;
    }

    if (endDate) {
      const end = new Date(endDate);
      // To include the entire end day, we filter for dates less than the start of the next day.
      end.setDate(end.getDate() + 1);
      const formattedEnd = format(end);
      if (formattedEnd) {
        filter._lte = formattedEnd;
      }
    }

    return Object.keys(filter).length > 0 ? filter : undefined;
  };

  // Build where clause based on filters
  const whereClause = useMemo(() => {
    const where: any = {};
    
    // Helper function to add filter for a field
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

    // Add Hizmet_Kodu filter - only apply text filter when user manually filters
    // Don't restrict by reqGroupArr to show all data
    if (filters.Hizmet_Kodu && "value" in filters.Hizmet_Kodu && filters.Hizmet_Kodu.value !== null && String(filters.Hizmet_Kodu.value).trim() !== "") {
      const filterValue = String(filters.Hizmet_Kodu.value).trim();
      where.Hizmet_Kodu = {
        i_like: `%${filterValue}%`,
      };
    }
    // No default Hizmet_Kodu filter - show all data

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

    // Add filters for all columns
    addFilter("Talep_No", filters.Talep_No);
    addFilter("Hizmet", filters.Hizmet);
    addFilter("Konu", filters.Konu);
    addFilter("Olay", filters.Olay);
    addFilter("Olay_Code", filters.Olay_Code);
    addFilter("Performans_Parametresi", filters.Performans_Parametresi);
    addFilter("Kategori_Protokolu", filters.Kategori_Protokolu);
    addFilter("Randevu_Zamani", filters.Randevu_Zamani);
    addFilter("Randevu_Durumu", filters.Randevu_Durumu);
    addFilter("Yanitlama_Tarihi", filters.Yanitlama_Tarihi);
    addFilter("Cozulme_Tarihi", filters.Cozulme_Tarihi);
    addFilter("Durum", filters.Durum);
    addFilter("Hedef_Yanitlama_Suresi", filters.Hedef_Yanitlama_Suresi);
    addFilter("Hedef_Duzeltme_Suresi", filters.Hedef_Duzeltme_Suresi);
    addFilter("Talep_Edilen_Ek_Sure", filters.Talep_Edilen_Ek_Sure);
    addFilter("Onay_Verilen_Tarih", filters.Onay_Verilen_Tarih);
    addFilter("Talep_Edilen_Onayli_Sure", filters.Talep_Edilen_Onayli_Sure);
    addFilter("Toplam_Sure", filters.Toplam_Sure);
    addFilter("Gerceklesen_Yanitlama_Suresi", filters.Gerceklesen_Yanitlama_Suresi);
    addFilter("Gerceklesen_Duzeltme_Suresi", filters.Gerceklesen_Duzeltme_Suresi);
    addFilter("Yanitlama_Periyodu", filters.Yanitlama_Periyodu);
    addFilter("Duzeltme_Periyodu", filters.Duzeltme_Periyodu);
    addFilter("Kesinti_Turu", filters.Kesinti_Turu);
    addFilter("Kesinti_Orani", filters.Kesinti_Orani);
    addFilter("Kaynak", filters.Kaynak);
    addFilter("Bildiren_Kisi", filters.Bildiren_Kisi);
    addFilter("Olusturan_Kisi", filters.Olusturan_Kisi);
    addFilter("Aciklama", filters.Aciklama);
    addFilter("Kok_Neden", filters.Kok_Neden);
    addFilter("Kok_Neden_Aciklamasi", filters.Kok_Neden_Aciklamasi);
    addFilter("Cozen_Kullanici_Kodu", filters.Cozen_Kullanici_Kodu);
    addFilter("Cozen_Kullanici", filters.Cozen_Kullanici);
    addFilter("Itiraz_Tarihi", filters.Itiraz_Tarihi);
    addFilter("Mahal_Kodu", filters.Mahal_Kodu);
    addFilter("Mahal_Adi", filters.Mahal_Adi);
    addFilter("Mahal_Sinifi", filters.Mahal_Sinifi);
    addFilter("Bina", filters.Bina);
    addFilter("Blok", filters.Blok);
    addFilter("Kat", filters.Kat);
    addFilter("Envanter_Adi", filters.Envanter_Adi);
    addFilter("Envanter_RFID", filters.Envanter_RFID);
    addFilter("Hata_Puani", filters.Hata_Puani);

    return where;
  }, [
    reqGroupArr,
    filters.Hizmet_Kodu,
    filters.Talep_No,
    filters.Hizmet,
    filters.Konu,
    filters.Olay,
    filters.Olay_Code,
    filters.Performans_Parametresi,
    filters.Kategori_Protokolu,
    filters.Olusturma_Zamani,
    selectedDateRange,
    filters.Randevu_Zamani,
    filters.Randevu_Durumu,
    filters.Yanitlama_Tarihi,
    filters.Cozulme_Tarihi,
    filters.Durum,
    filters.Hedef_Yanitlama_Suresi,
    filters.Hedef_Duzeltme_Suresi,
    filters.Talep_Edilen_Ek_Sure,
    filters.Onay_Verilen_Tarih,
    filters.Talep_Edilen_Onayli_Sure,
    filters.Toplam_Sure,
    filters.Gerceklesen_Yanitlama_Suresi,
    filters.Gerceklesen_Duzeltme_Suresi,
    filters.Yanitlama_Periyodu,
    filters.Duzeltme_Periyodu,
    filters.Kesinti_Turu,
    filters.Kesinti_Orani,
    filters.Kaynak,
    filters.Bildiren_Kisi,
    filters.Olusturan_Kisi,
    filters.Aciklama,
    filters.Kok_Neden,
    filters.Kok_Neden_Aciklamasi,
    filters.Cozen_Kullanici_Kodu,
    filters.Cozen_Kullanici,
    filters.Itiraz_Tarihi,
    filters.Mahal_Kodu,
    filters.Mahal_Adi,
    filters.Mahal_Sinifi,
    filters.Bina,
    filters.Blok,
    filters.Kat,
    filters.Envanter_Adi,
    filters.Envanter_RFID,
    filters.Hata_Puani,
  ]);

  const aggregateWhere = useMemo(() => {
    // Use the same whereClause for aggregate query to ensure pagination counts match filtered data
    return whereClause;
  }, [whereClause]);

  const { data, loading, error } = useAnalytical_Talep_Veri_SetiQuery({
    variables: {
      where: whereClause,
      limit: lazyParams.rows,
      offset: lazyParams.first,
      analyticalTalepVeriSetiAggregateWhere2: aggregateWhere,
    },
  });
  console.log(data);

  const onPage = (event: any) => {
    setLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const onPageChange = (event: any) => {
    setLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  const tableData = useMemo(() => {
    if (!data?.analytical_Talep_Veri_Seti) return [];
    return data.analytical_Talep_Veri_Seti.map((item: any) => ({
      Talep_No: item.Talep_No ?? "-",
      Hizmet_Kodu: item.Hizmet_Kodu ?? "-",
      Hizmet: item.Hizmet ?? "-",
      Konu: item.Konu ?? "-",
      Olay: item.Olay ?? "-",
      Olay_Code: item.Olay_Code ?? "-",
      Performans_Parametresi: item.Performans_Parametresi ?? "-",
      Kategori_Protokolu: item.Kategori_Protokolu ?? "-",
      Olusturma_Zamani: item.Olusturma_Zamani ?? "-",
      Randevu_Zamani: item.Randevu_Zamani ?? "-",
      Randevu_Durumu: item.Randevu_Durumu ?? "-",
      Yanitlama_Tarihi: item.Yanitlama_Tarihi ?? "-",
      Cozulme_Tarihi: item.Cozulme_Tarihi ?? "-",
      Durum: item.Durum ?? "-",
      Hedef_Yanitlama_Suresi: item.Hedef_Yanitlama_Suresi ?? "-",
      Hedef_Duzeltme_Suresi: item.Hedef_Duzeltme_Suresi ?? "-",
      Talep_Edilen_Ek_Sure: item.Talep_Edilen_Ek_Sure ?? "-",
      Onay_Verilen_Tarih: item.Onay_Verilen_Tarih ?? "-",
      Talep_Edilen_Onayli_Sure: item.Talep_Edilen_Onayli_Sure ?? "-",
      Toplam_Sure: item.Toplam_Sure ?? "-",
      Gerceklesen_Yanitlama_Suresi: item.Gerceklesen_Yanitlama_Suresi ?? "-",
      Gerceklesen_Duzeltme_Suresi: item.Gerceklesen_Duzeltme_Suresi ?? "-",
      Yanitlama_Periyodu: item.Yanitlama_Periyodu ?? "-",
      Duzeltme_Periyodu: item.Duzeltme_Periyodu ?? "-",
      Kesinti_Turu: item.Kesinti_Turu ?? "-",
      Kesinti_Orani: item.Kesinti_Orani ?? "-",
      Kaynak: item.Kaynak ?? "-",
      Bildiren_Kisi: item.Bildiren_Kisi ?? "-",
      Olusturan_Kisi: item.Olusturan_Kisi ?? "-",
      Aciklama: item.Aciklama ?? "-",
      Kok_Neden: item.Kok_Neden ?? "-",
      Kok_Neden_Aciklamasi: item.Kok_Neden_Aciklamasi ?? "-",
      Cozen_Kullanici_Kodu: item.Cozen_Kullanici_Kodu ?? "-",
      Cozen_Kullanici: item.Cozen_Kullanici ?? "-",
      Itiraz_Tarihi: item.Itiraz_Tarihi ?? "-",
      Mahal_Kodu: item.Mahal_Kodu ?? "-",
      Mahal_Adi: item.Mahal_Adi ?? "-",
      Mahal_Sinifi: item.Mahal_Sinifi ?? "-",
      Bina: item.Bina ?? "-",
      Blok: item.Blok ?? "-",
      Kat: item.Kat ?? "-",
      Envanter_Adi: item.Envanter_Adi ?? "-",
      Envanter_RFID: item.Envanter_RFID ?? "-",
      Hata_Puani: item.Hata_Puani ?? "-",
    }));
  }, [data]);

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
      field: _field,
      currentValue: _currentValue,
      applyFilter: _applyFilter,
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

  // Export configuration for async server-side export
  
  // Get GraphQL query as string
  const exportGraphqlQuery = useMemo(() => {
    // Convert the gql document to a string programmatically using print
    // This ensures the exported query is always in sync with the original query
    let queryString = print(REQUEST_DATA_REPORTS);
    
    // Remove @api directive if present (backend doesn't need it)
    // Remove @api(name: generalHasura) or any @api directive completely
    queryString = queryString
      .replace(/@api\s*\([^)]*\)/g, "") // Remove @api(...) including @api(name: generalHasura)
      .trim();
    
    return queryString;
  }, []);

  const exportGraphqlVariables = useMemo(() => {
    const vars: any = {
      limit: 100000000, // Large limit to get all data for export
      offset: 0,
      where: whereClause,
      analyticalTalepVeriSetiAggregateWhere2: aggregateWhere,
    };
    return vars;
  }, [whereClause, aggregateWhere]);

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

  const columns = [
    { field: "Talep_No", header: t("Request Number"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hizmet_Kodu", header: t("Service Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hizmet", header: t("Service"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Konu", header: t("Subject"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Olay", header: t("Case"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Olay_Code", header: t("Case Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Performans_Parametresi", header: t("Performance Parameter"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Kategori_Protokolu", header: t("Category Protocol Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { 
      field: "Olusturma_Zamani", 
      header: t("Creation Time"), 
      filterPlaceholder: t("Select date range"), 
      filter: true, 
      sortable: true,
      body: createDateBodyTemplate<Record<string, any>>("Olusturma_Zamani"),
      filterElement: olusturmaZamaniFilterElement,
    },
    { field: "Randevu_Zamani", header: t("Appointment Date"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Randevu_Durumu", header: t("Appointment Status"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Yanitlama_Tarihi", header: t("Answer Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Cozulme_Tarihi", header: t("Resolution Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Durum", header: t("Status"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hedef_Yanitlama_Suresi", header: t("Target Answer Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hedef_Duzeltme_Suresi", header: t("Target Resolution Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Talep_Edilen_Ek_Sure", header: t("Requested Extra Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Onay_Verilen_Tarih", header: t("Approval Date"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Talep_Edilen_Onayli_Sure", header: t("Requested Approval Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Toplam_Sure", header: t("Total Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Gerceklesen_Yanitlama_Suresi", header: t("Actual Answer Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Gerceklesen_Duzeltme_Suresi", header: t("Actual Resolution Time"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Yanitlama_Periyodu", header: t("Answer Period"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Duzeltme_Periyodu", header: t("Resolution Period"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Kesinti_Turu", header: t("Interruption Type"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Kesinti_Orani", header: t("Interruption Rate"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Kaynak", header: t("Source"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Bildiren_Kisi", header: t("Reported By"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Olusturan_Kisi", header: t("Created By"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Aciklama", header: t("Description"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Kok_Neden", header: t("Root Cause"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Kok_Neden_Aciklamasi", header: t("Root Cause Description"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Cozen_Kullanici_Kodu", header: t("User Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Cozen_Kullanici", header: t("User Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Itiraz_Tarihi", header: t("Refusal Date"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Mahal_Kodu", header: t("Area Code"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Mahal_Adi", header: t("Area Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Mahal_Sinifi", header: t("Location Class"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Bina", header: t("Building"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Blok", header: t("Block"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Kat", header: t("Floor"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Envanter_Adi", header: t("Equipment Name"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Envanter_RFID", header: t("Equipment RFID"), filterPlaceholder: t("Search"), filter: true, sortable: true },
    { field: "Hata_Puani", header: t("Error Score"), filterPlaceholder: t("Search"), filter: true, sortable: true },
  ];

  return (
    <ReportTable
      title={t("Request Dataset")}
      data={tableData}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      first={lazyParams.first}
      loading={loading}
      onPageChange={onPageChange}
      totalRecords={data?.analytical_Talep_Veri_Seti_aggregate?.aggregate?.count || 0}
      storageKey="RequestDataReport01_visibleColumns"
      exportGraphqlQuery={exportGraphqlQuery}
      exportGraphqlVariables={exportGraphqlVariables}
      exportApiClient={exportApiClient}
    />
  );
};

export default RequestDataReport01;
