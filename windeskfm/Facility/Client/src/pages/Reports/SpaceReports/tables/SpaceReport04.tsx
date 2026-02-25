import React, { useState, useMemo, useEffect } from "react";
import { FilterMatchMode } from "primereact/api";
import type { DataTableFilterMeta } from "primereact/datatable";
import ReportTable from "../../ReportTable";
import QRCode from "qrcode";
import { useBrdg_Facility_StructureLazyQuery } from "@/graphql/queries/hasura/spaceReports.queries.general.hooks";
import { useTranslation } from "react-i18next";
import { useLazyParams } from "@/hooks/useLazyParams";

export const SpaceReport04 = () => {
  const { t } = useTranslation(["common"]);
  const { lazyParams, setLazyParams } = useLazyParams();

  const [filters, setFilters] = useState<DataTableFilterMeta>({
    Code: { value: null, matchMode: FilterMatchMode.CONTAINS },
    Name: { value: null, matchMode: FilterMatchMode.CONTAINS },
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
    addFilter("Space_Code", filters.Code);
    addFilter("Space_Name", filters.Name);

    return where;
  }, [filters.Code, filters.Name]);

  const QRCodeCell: React.FC<{ value: string }> = ({ value }) => {
    const [url, setUrl] = useState<string | null>(null);
    useEffect(() => {
      let isMounted = true;
      if (value) {
        QRCode.toDataURL(value, { errorCorrectionLevel: "M", margin: 1, scale: 4 })
          .then((u: string) => {
            if (isMounted) setUrl(u);
          })
          .catch(() => setUrl(null));
      } else {
        setUrl(null);
      }
      return () => {
        isMounted = false;
      };
    }, [value]);
    if (!value) return null;
    return url ? <img src={url} alt={value} style={{ width: 65, height: 65 }} /> : null;
  };

  const columns = [
    { field: "Code", header: t("Space Code"), filterPlaceholder: t("Search space code"), filter: true },
    { field: "Name", header: t("Space Name"), filterPlaceholder: t("Search space name"), filter: true },

    {
      field: "QR",
      header: "QR",
      body: (row: any) => <QRCodeCell value={row.Code} />,
      sortable: false,
      filter: false,
    },
  ];

  const [getSpaceData, { data: spaceData, loading: spaceLoading }] = useBrdg_Facility_StructureLazyQuery({
    fetchPolicy: "no-cache",
  });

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
      Code: item.Space_Code,
      Name: item.Space_Name,
    }));
  }, [spaceData]);

  // Callback to fetch all data for export (without pagination)
  const fetchAllData = async () => {
    const { data: allSpaceData } = await getSpaceData({
      variables: {
        where: whereClause,
        // Remove limit and offset to get all data
      },
    });

    if (!allSpaceData?.brdg_Facility_Structure) return [];

    return allSpaceData.brdg_Facility_Structure.map((item) => ({
      Code: item.Space_Code,
      Name: item.Space_Name,
    }));
  };

  return (
    <ReportTable
      title={t("Location Label Report")}
      data={data}
      columns={columns}
      filters={filters}
      onFiltersChange={setFilters}
      rows={lazyParams.rows}
      loading={spaceLoading}
      rowHover
      excelQrFromField="Code"
      excelQrColumnHeader="QR"
      first={lazyParams.first}
      totalRecords={spaceData?.brdg_Facility_Structure_aggregate?.aggregate?.count || 0}
      onPage={setLazyParams}
      storageKey="SpaceReport04_visibleColumns"
      onPageChange={setLazyParams}
      onFetchAllData={fetchAllData}
      exportData={data}
    />
  );
};
