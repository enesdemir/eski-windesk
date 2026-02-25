import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { Tag } from "primereact/tag";
import SignumTable from "@/components/SignumTable/SignumTable";
import { IColumn, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import { useWarehouseOperationsQuery } from "@/graphql/queries/warehouse/warehouseOperations.queries.general.hooks";
import { useGetComponentsByKeysLazyQuery } from "@/graphql/queries/asset/components.queries.general.hooks";
import { useAssetSparesLazyQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import { useResourcesLazyQuery } from "@/graphql/queries/asset/resource.queries.general.hooks";
import { useGetUsersByIdLazyQuery } from "@/graphql/queries/user/userGetAll.queries.general.hooks";
import { useGetSpacesLazyQuery } from "@/graphql/queries/facility/spaces.queries.general.hooks";
import { FilterType, SortDirection } from "@/Enums/Common/common.enum";
import { format } from "date-fns";
import { CreatePDFComponenets } from "./CreatePDFComponent";
import {
  WarehouseInOutOperationsSearchPanel,
  InOutOperationsSearchFilters,
} from "./WarehouseInOutOperationsSearchPanel";

interface Params {
  warehouseName: string;
}

const initialInOutFilters: InOutOperationsSearchFilters = {
  operationDateRange: null,
  transactionDateRange: null,
  operationType: null,
  name: "",
  type: null,
  deliveryReason: null,
  documentNo: "",
};

export default function WarehouseInOutOperationsTab({ warehouseName }: Params) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const { uid } = useParams<{ uid: string }>();
  const { lazyParams, setLazyParams } = useLazyParams();
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [enrichedData, setEnrichedData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [createPdfShow, setCreatePdfShow] = useState(false);
  const [searchFilters, setSearchFilters] = useState<InOutOperationsSearchFilters>(initialInOutFilters);

  const [getComponents] = useGetComponentsByKeysLazyQuery();
  const [getSpares] = useAssetSparesLazyQuery();
  const [getResources] = useResourcesLazyQuery();
  const [getUsers] = useGetUsersByIdLazyQuery();
  const [getSpaces] = useGetSpacesLazyQuery();
  const [operationData, setOperationData] = useState<any>({});
  const [enrichmentCache, setEnrichmentCache] = useState<Map<string, any>>(new Map());

  const operationTypeBodyTemplate = (rowData: any) => {
    const isIn = rowData.operationType === "IN";
    return (
      <Tag
        value={isIn ? t("In") : t("Out")}
        severity={isIn ? "success" : "warning"}
        icon={isIn ? "pi pi-arrow-down" : "pi pi-arrow-up"}
      />
    );
  };

  const dateBodyTemplate = (rowData: any) => {
    if (!rowData.operationDate) return "-";
    const dateStr = rowData.operationDate.includes("Z") ? rowData.operationDate : rowData.operationDate + "Z";
    const date = new Date(dateStr);
    return format(date, "dd/MM/yyyy");
  };

  const dateTimeBodyTemplate = (rowData: any) => {
    if (!rowData.createdAt) return "-";
    const dateStr = rowData.createdAt.includes("Z") ? rowData.createdAt : rowData.createdAt + "Z";
    const date = new Date(dateStr);
    return format(date, "dd/MM/yyyy HH:mm");
  };

  type TagSeverity = "info" | "warning" | "success" | "danger" | null | undefined;

  const typeSeverityMap: Record<string, TagSeverity> = {
    resource: "info",
    spare: "warning",
    component: "success",
  };

  const typeBodyTemplate = (rowData: any) => {
    const severity = typeSeverityMap[rowData.assetType] ?? null;

    return <Tag value={t(rowData.assetType)} severity={severity} />;
  };

  const reasonBodyTemplate = (rowData: any) => {
    const renderReason = () => {
      switch (rowData.deliveryReason) {
        case "purchase":
          return <span>{t("Purchase")}</span>;
        case "counting_error":
          return <span>{t("Counting Error")}</span>;
        case "return_from_assignment":
          return (
            <span>
              {t("Return from Assignment")}
              {rowData.userName && (
                <span style={{ marginLeft: "8px", color: "#2196F3", fontWeight: "500" }}>← {rowData.userName}</span>
              )}
            </span>
          );
        case "assignment":
          return (
            <span>
              {t("Assignment")}
              {rowData.userName && (
                <span style={{ marginLeft: "8px", color: "#4CAF50", fontWeight: "500" }}>→ {rowData.userName}</span>
              )}
            </span>
          );
        case "return_to_supplier":
          return (
            <span>
              {t("Return to Supplier")}
              {rowData.supplierCompanyUID && (
                <span style={{ marginLeft: "8px", color: "#FF9800", fontWeight: "500" }}>
                  → {rowData.supplierCompanyUID}
                </span>
              )}
            </span>
          );
        case "LocationSetup":
          return (
            <span>
              {t("Location Setup")}
              {rowData.spaceName && (
                <span style={{ marginLeft: "8px", color: "#9C27B0", fontWeight: "500" }}>→ {rowData.spaceName}</span>
              )}
            </span>
          );

        case "scrap":
          return <span>{t("Scrap")}</span>;
        default:
          return <span>{rowData.deliveryReason || "-"}</span>;
      }
    };

    return renderReason();
  };

  const columns: IColumn[] = [
    {
      field: "createdAt",
      header: "Operation Date",
      sortable: true,
      filter: false,
      filterType: "date",
      generalFilter: false,
      template: dateTimeBodyTemplate,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        if (!searchValue) return {};
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "operationDate",
      header: "Transaction Date",
      sortable: true,
      filter: false,
      filterType: "date",
      generalFilter: false,
      template: dateBodyTemplate,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        if (!searchValue) return {};
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "operationType",
      header: "Operation Type",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,
      template: operationTypeBodyTemplate,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "name",
      header: "Material Name",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,
      // Backend name field is empty; real name comes from enrichment → filter client-side in mapper
      onFilter: () => ({}),
    },
    {
      field: "type",
      header: "Material Type",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,

      template: typeBodyTemplate,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        if (searchValue == null || String(searchValue).trim() === "") return {};
        return {
          where: {
            assetType: searchValue,
          },
        };
      },
    },
    {
      field: "description",
      header: "Description",
      sortable: false,
      filter: false,
      filterType: "text",
      // generalFilter: true,
      generalFilter: false,

      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "amount",
      header: "Quantity",
      sortable: true,
      filter: false,
      filterType: "number",
      generalFilter: false,

      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: parseFloat(searchValue) || 0,
          },
        };
      },
    },
    {
      field: "unit",
      header: "Unit",
      sortable: false,
      filter: false,
      generalFilter: false,

      template: (rowData: any) => rowData.unit || "-",
    },
    {
      field: "deliveryReason",
      header: "Reason",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,

      template: reasonBodyTemplate,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "documentNo",
      header: "Document Number",
      sortable: true,
      filter: true,
      filterType: "text",
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
  ];

  const nameFilterValue = lazyParams?.filters?.name?.searchValue?.trim?.() || "";
  const hasNameFilter = nameFilterValue.length > 0;
  const MATERIAL_NAME_FETCH_LIMIT = 500;

  const warehouseOperationsMapper = useMemo(() => {
    return (data: any) => {
      const operations = data?.warehouseOperations || [];
      let totalCount = data?.warehouseOperationsConnection?.totalCount || 0;

      const mappedOperations = operations.map((op: any) => {
        const cached = enrichmentCache.get(op.uid);
        return cached || op;
      });

      const needsEnrichment = operations.filter((op: any) => !enrichmentCache.has(op.uid));
      if (needsEnrichment.length > 0) {
        setTimeout(() => enrichOperationsStable(needsEnrichment), 0);
      }

      let resultData = mappedOperations;
      if (nameFilterValue) {
        const lower = nameFilterValue.toLowerCase();
        resultData = mappedOperations.filter(
          (op: any) => op?.name && String(op.name).toLowerCase().includes(lower),
        );
        totalCount = resultData.length;
      }

      return {
        data: resultData,
        totalCount,
      };
    };
  }, [enrichmentCache, nameFilterValue]);

  // Stable ref so the mapper's setTimeout always calls the latest version
  const enrichOperationsRef = useRef<(ops: any[]) => void>(() => {});

  const enrichOperationsStable = useCallback((ops: any[]) => {
    enrichOperationsRef.current(ops);
  }, []);

  const enrichOperations = async (operations: any[]) => {
    if (operations.length === 0) return;

    try {
      setLoading(true);

      const componentKeys = Array.from(
        new Set(operations.filter((op: any) => op.assetType === "component").map((op: any) => op.assetReferenceId)),
      ).filter(Boolean) as string[];

      const spareKeys = Array.from(
        new Set(operations.filter((op: any) => op.assetType === "spare").map((op: any) => op.assetReferenceId)),
      ).filter(Boolean) as string[];

      const resourceKeys = Array.from(
        new Set(operations.filter((op: any) => op.assetType === "resource").map((op: any) => op.assetReferenceId)),
      ).filter(Boolean) as string[];

      const userIds = Array.from(
        new Set(
          operations
            .filter(
              (op: any) =>
                (op.deliveryReason === "assignment" || op.deliveryReason === "return_from_assignment") &&
                (op.deliveredByReferenceId || op.delivererReferenceId),
            )
            .map((op: any) => op.deliveredByReferenceId || op.delivererReferenceId),
        ),
      ).filter(Boolean) as string[];

      const spaceKeys = Array.from(
        new Set(
          operations
            .filter((op: any) => op.deliveryReason === "LocationSetup" && op.spaceReferenceId)
            .map((op: any) => op.spaceReferenceId),
        ),
      ).filter(Boolean) as string[];

      const [componentsResult, sparesResult, resourcesResult, usersResult, spacesResult] = await Promise.all([
        componentKeys.length > 0
          ? getComponents({ variables: { where: { key_IN: componentKeys } } })
          : Promise.resolve({ data: null }),
        spareKeys.length > 0
          ? getSpares({ variables: { where: { key_IN: spareKeys } } })
          : Promise.resolve({ data: null }),
        resourceKeys.length > 0
          ? getResources({ variables: { resourcesWhere2: { key_IN: resourceKeys } } })
          : Promise.resolve({ data: null }),
        userIds.length > 0
          ? getUsers({
              variables: {
                parentOfUsersWhere2: { referenceId_IN: userIds },
                where: { isDeleted: false },
              },
            })
          : Promise.resolve({ data: null }),
        spaceKeys.length > 0
          ? getSpaces({
              variables: {
                where: { key_IN: spaceKeys },
              },
            })
          : Promise.resolve({ data: null }),
      ]);

      const componentsMap = new Map(componentsResult.data?.components?.map((c: any) => [c.key, c]) || []);
      const sparesMap = new Map(sparesResult.data?.assetSpares?.map((s: any) => [s.key, s]) || []);
      const resourcesMap = new Map(resourcesResult.data?.resources?.map((r: any) => [r.key, r]) || []);
      const usersMap = new Map(
        usersResult.data?.users?.flatMap(
          (u: any) =>
            u.parentOfUsers?.map((parent: any) => [
              parent.referenceId,
              `${parent.firstName || ""} ${parent.lastName || ""}`.trim() || parent.username,
            ]) || [],
        ) || [],
      );

      const spacesMap = new Map(spacesResult.data?.spaces?.map((s: any) => [s.key, s.name]) || []);

      const newCache = new Map(enrichmentCache);
      operations.forEach((operation: any) => {
        let assetDetails = null;
        let unit = null;

        if (operation.assetType === "component" && operation.assetReferenceId) {
          assetDetails = componentsMap.get(operation.assetReferenceId);
          if (assetDetails?.ComponentType?.[0]?.measurementUnitByMeasurementUnits) {
            const measurementUnit = assetDetails.ComponentType[0].measurementUnitByMeasurementUnits.find(
              (mu: any) => mu.language === language,
            );
            unit = measurementUnit?.name;
          }
        } else if (operation.assetType === "spare" && operation.assetReferenceId) {
          assetDetails = sparesMap.get(operation.assetReferenceId);

          if (assetDetails?.assetType?.[0]?.measurementUnitByMeasurementUnits) {
            const measurementUnit = assetDetails.assetType[0].measurementUnitByMeasurementUnits.find(
              (mu: any) => mu.language === language,
            );
            unit = measurementUnit?.name;
          }
        } else if (operation.assetType === "resource" && operation.assetReferenceId) {
          assetDetails = resourcesMap.get(operation.assetReferenceId);

          if (assetDetails?.assetType?.[0]?.measurementUnitByMeasurementUnits) {
            const measurementUnit = assetDetails.assetType[0].measurementUnitByMeasurementUnits.find(
              (mu: any) => mu.language === language,
            );
            unit = measurementUnit?.name;
          }
        }

        let userName = null;
        if (operation.deliveryReason === "assignment" || operation.deliveryReason === "return_from_assignment") {
          const userId = operation.deliveredByReferenceId || operation.delivererReferenceId;
          if (userId) {
            userName = usersMap.get(userId);
          }
        }

        let spaceName = null;
        if (operation.deliveryReason === "LocationSetup" && operation.spaceReferenceId) {
          spaceName = spacesMap.get(operation.spaceReferenceId);
        }

        const enrichedOp = {
          ...operation,
          name: assetDetails?.name || operation.name || "-",
          userName: userName,
          spaceName: spaceName,
          unit: unit || operation.unit || "-",
        };

        newCache.set(operation.uid, enrichedOp);
      });

      setEnrichmentCache(newCache);
    } catch (error) {
      console.error("Error enriching operations:", error);
    } finally {
      setLoading(false);
    }
  };

  enrichOperationsRef.current = enrichOperations;

  useEffect(() => {
    setEnrichmentCache(new Map());
  }, [uid]);

  const handleDeliveryReceiptCreatePDF = (rowData: any) => {
    setCreatePdfShow(true);
    setOperationData(rowData);
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    selection: selectedRows,
    onSelectionChange: (e: any) => setSelectedRows(e.value),
    loading: loading,
    actionColumns: {
      show: true,
      setSelectedItem: setOperationData,
      handleDeliveryReceiptCreatePDF: handleDeliveryReceiptCreatePDF,
    },
    isGeneralSearch: false,
  };

  // Build date filter where conditions from lazyParams
  const dateWhere: Record<string, string> = {};
  const opDateFrom = lazyParams?.filters?.operationDateFrom;
  const opDateTo = lazyParams?.filters?.operationDateTo;
  const txDateFrom = lazyParams?.filters?.transactionDateFrom;
  const txDateTo = lazyParams?.filters?.transactionDateTo;
  if (opDateFrom?.searchValue) dateWhere[`${opDateFrom.searchField}_${opDateFrom.searchType}`] = opDateFrom.searchValue;
  if (opDateTo?.searchValue) dateWhere[`${opDateTo.searchField}_${opDateTo.searchType}`] = opDateTo.searchValue;
  if (txDateFrom?.searchValue) dateWhere[`${txDateFrom.searchField}_${txDateFrom.searchType}`] = txDateFrom.searchValue;
  if (txDateTo?.searchValue) dateWhere[`${txDateTo.searchField}_${txDateTo.searchType}`] = txDateTo.searchValue;

  const tableContext = useTable({
    columns,
    dataMapper: warehouseOperationsMapper,
    query: useWarehouseOperationsQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          warehouseUid: uid,
          operationType_IN: ["IN", "OUT"],
          ...dateWhere,
        },
        warehouseOperationsConnectionWhere2: {
          isDeleted: false,
          warehouseUid: uid,
          operationType_IN: ["IN", "OUT"],
          ...dateWhere,
        },
        options: {
          limit: hasNameFilter ? MATERIAL_NAME_FETCH_LIMIT : lazyParams.rows,
          offset: hasNameFilter ? 0 : lazyParams.first,
          sort: [
            {
              [`${lazyParams.sortField || "operationDate"}`]: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
            },
          ],
        },
      },
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const query = searchField.map((field) => {
        return { [`${field}_${FilterType.Matches}`]: `(?i).*${escapeRegExp(searchValue)}.*` };
      });

      return {
        where: {
          OR: query,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  return (
    <div>
      <div className="mb-3">
        <WarehouseInOutOperationsSearchPanel
          filters={searchFilters}
          setFilters={setSearchFilters}
          setLazyParams={setLazyParams}
        />
      </div>
      <SignumTable registerTable={tableContext} />
      {createPdfShow && (
        <CreatePDFComponenets
          show={createPdfShow}
          setShow={setCreatePdfShow}
          operationData={operationData}
          warehouseId={uid}
          operationTypes={["IN", "OUT"]}
        />
      )}
    </div>
  );
}
