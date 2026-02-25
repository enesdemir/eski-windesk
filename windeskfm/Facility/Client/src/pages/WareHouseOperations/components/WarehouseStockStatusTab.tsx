import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import { TreeTable } from "primereact/treetable";
import { Column } from "primereact/column";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { Panel } from "primereact/panel";
import { OverlayPanel } from "primereact/overlaypanel";
import { useWarehousesQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";
import { useGetComponentsByKeysLazyQuery } from "@/graphql/queries/asset/components.queries.general.hooks";
import { useAssetSparesLazyQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import { useResourcesLazyQuery } from "@/graphql/queries/asset/resource.queries.general.hooks";
import { useStockThresholdsLazyQuery } from "@/graphql/queries/warehouse/warehouseStockThreshold.queries.general.hooks";
import { format } from "date-fns";
import { useParams } from "react-router-dom";

interface WarehouseStockStatusTabProps {
  refreshKey?: number;
}

export default function WarehouseStockStatusTab({ refreshKey }: WarehouseStockStatusTabProps = {}) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const [tableData, setTableData] = useState<any[]>([]);
  const [filteredData, setFilteredData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<any>({});
  const [globalFilter, setGlobalFilter] = useState<string>("");
  const [thresholdFilter, setThresholdFilter] = useState<string | undefined>(undefined);
  const [typeFilter, setTypeFilter] = useState<string | undefined>(undefined);
  const [searchPanelFilters, setSearchPanelFilters] = useState<{
    materialName: string;
    type: string | undefined;
    thresholdStatus: string | undefined;
    expireDateRange: (Date | null)[] | null;
    amountMin: string;
    amountMax: string;
    unit: string;
    createdAtRange: (Date | null)[] | null;
  }>({
    materialName: "",
    type: undefined,
    thresholdStatus: undefined,
    expireDateRange: null,
    amountMin: "",
    amountMax: "",
    unit: "",
    createdAtRange: null,
  });
  const [expireDateRangeFilter, setExpireDateRangeFilter] = useState<(Date | null)[] | null>(null);
  const [amountMinFilter, setAmountMinFilter] = useState<number | null>(null);
  const [amountMaxFilter, setAmountMaxFilter] = useState<number | null>(null);
  const [unitFilter, setUnitFilter] = useState<string>("");
  const [createdAtRangeFilter, setCreatedAtRangeFilter] = useState<(Date | null)[] | null>(null);
  const [expireDateRange, setExpireDateRange] = useState<Date[] | null>(null);
  const { uid } = useParams<{ uid: string }>();
  const prevRefreshKeyRef = useRef<number | undefined>(undefined);
  const thresholdFilterPanelRef = useRef<OverlayPanel | null>(null);
  const typeFilterPanelRef = useRef<OverlayPanel | null>(null);
  const expireDateFilterPanelRef = useRef<OverlayPanel | null>(null);

  const [getComponents] = useGetComponentsByKeysLazyQuery();
  const [getSpares] = useAssetSparesLazyQuery();
  const [getResources] = useResourcesLazyQuery();
  const [getStockThresholds] = useStockThresholdsLazyQuery();

  const getThresholdStatus = (amount: number, threshold: { min?: number; max?: number; critic?: number } | null) => {
    // 1. UNDEFINED: Missing threshold definitions
    if (!threshold || threshold.min === undefined || threshold.max === undefined || threshold.critic === undefined) {
      return { status: "undefined", label: t("Undefined"), severity: null };
    }

    const { min, max, critic } = threshold;

    // EXCESS STOCK: Stock is at or above the maximum capacity
    // This check is prioritized to correctly handle cases where thresholds might be misconfigured (e.g., max < min).
    if (amount >= max) {
      return { status: "excess", label: t("Excess Stock"), severity: "warning" as const };
    }

    // CRITICAL: Stock is at or below the minimum safe level
    if (amount <= min) {
      return { status: "critical", label: t("Critical"), severity: "danger" as const };
    }

    // WARNING: Stock is above min but still within the "critic" (warning) zone
    if (amount <= critic) {
      return { status: "warning", label: t("Warning"), severity: "warning" as const };
    }

    // NORMAL: Everything else (between critic and max)
    return { status: "normal", label: t("Normal"), severity: "success" as const };
  };

  const { data: warehouseData, loading: warehouseLoading, refetch: refetchWarehouses } = useWarehousesQuery({
    variables: {
      where: {
        isDeleted: false,
        uid: uid,
      },
      warehousesConnectionWhere2: {
        isDeleted: false,
      },
    },
    fetchPolicy: "network-only", // Her zaman fresh data çek
  });

  // refreshKey değiştiğinde warehouse query'sini refetch et
  useEffect(() => {
    if (refreshKey !== undefined && refreshKey !== prevRefreshKeyRef.current) {
      prevRefreshKeyRef.current = refreshKey;
      if (prevRefreshKeyRef.current !== undefined) {
        refetchWarehouses();
      }
    }
  }, [refreshKey, refetchWarehouses]);

  useEffect(() => {
    const fetchAssetDetails = async () => {
      if (!warehouseData?.warehouses) return;

      setLoading(true);
      try {
        const warehouses = warehouseData.warehouses;
        const allAssetDetails: any[] = [];

        // Collect all unique asset referenceIds to fetch thresholds
        const allReferenceIds = new Set<string>();
        for (const warehouse of warehouses) {
          if (warehouse.Assets) {
            warehouse.Assets.forEach((asset: any) => {
              if (asset.referenceId) {
                allReferenceIds.add(asset.referenceId);
              }
            });
          }
        }

        // Fetch StockThresholds for all assets
        const thresholdsMap = new Map<string, { min?: number; max?: number; critic?: number }>();
        if (allReferenceIds.size > 0 && uid) {
          try {
            const {
              data: thresholdsData,
              error,
              loading: thresholdsLoading,
            } = await getStockThresholds({
              variables: {
                where: {
                  isDeleted: false,
                  Warehouse_SOME: {
                    uid: uid,
                    isDeleted: false,
                  },
                  Assets_SOME: {
                    referenceId_IN: Array.from(allReferenceIds),
                    isDeleted: false,
                  },
                },
              },
            });

            // Debug: Apollo query sonuçlarını console'da görmek için
            if (process.env.NODE_ENV === "development") {
              console.log("🔍 Apollo StockThresholds Query Debug:", {
                warehouseUid: uid,
                referenceIds: Array.from(allReferenceIds),
                referenceIdsCount: allReferenceIds.size,
                loading: thresholdsLoading,
                error: error,
                data: thresholdsData,
                thresholdsCount: thresholdsData?.stockThresholds?.length || 0,
                thresholds: thresholdsData?.stockThresholds,
              });
            }

            // Calculate stock amounts for each threshold's referenceId
            const stockAmountsMap = new Map<string, number>();
            for (const warehouse of warehouses) {
              if (warehouse.Assets) {
                warehouse.Assets.forEach((asset: any) => {
                  if (asset.referenceId && asset.amount) {
                    const currentAmount = stockAmountsMap.get(asset.referenceId) || 0;
                    stockAmountsMap.set(asset.referenceId, currentAmount + (asset.amount || 0));
                  }
                });
              }
            }

            thresholdsData?.stockThresholds?.forEach((threshold: any) => {
              threshold.Assets?.forEach((asset: any) => {
                if (asset.referenceId) {
                  const stockAmount = stockAmountsMap.get(asset.referenceId) || 0;
                  const thresholdStatus = getThresholdStatus(stockAmount, {
                    min: threshold.min,
                    max: threshold.max,
                    critic: threshold.critic,
                  });

                  // Debug: Test için threshold ve stok miktarı karşılaştırması
                  if (process.env.NODE_ENV === "development") {
                    console.log("📊 Threshold Test:", {
                      referenceId: asset.referenceId,
                      LOT: asset.LOT,
                      type: asset.type,
                      warehouseName: threshold.Warehouse?.[0]?.name || "N/A",
                      stockAmount: stockAmount,
                      threshold: {
                        min: threshold.min,
                        max: threshold.max,
                        critic: threshold.critic,
                      },
                      status: thresholdStatus.status,
                      label: thresholdStatus.label,
                      comparison: {
                        "amount <= min (Critical)": stockAmount <= (threshold.min || 0),
                        "min < amount <= critic (Warning)":
                          stockAmount > (threshold.min || 0) && stockAmount <= (threshold.critic || 0),
                        "critic < amount < max (Normal)":
                          stockAmount > (threshold.critic || 0) && stockAmount < (threshold.max || 0),
                        "amount >= max (Excess)": stockAmount >= (threshold.max || 0),
                      },
                    });
                  }

                  thresholdsMap.set(asset.referenceId, {
                    min: threshold.min ?? undefined,
                    max: threshold.max ?? undefined,
                    critic: threshold.critic ?? undefined,
                  });
                }
              });
            });
          } catch (error) {
            console.error("Error fetching stock thresholds:", error);
          }
        }

        for (const warehouse of warehouses) {
          if (!warehouse.Assets || warehouse.Assets.length === 0) continue;

          const componentKeys = warehouse.Assets.filter((a: any) => a.type === "component").map(
            (a: any) => a.referenceId,
          );
          const spareKeys = warehouse.Assets.filter((a: any) => a.type === "spare").map((a: any) => a.referenceId);
          const resourceKeys = warehouse.Assets.filter((a: any) => a.type === "resource").map(
            (a: any) => a.referenceId,
          );
          if (componentKeys.length > 0) {
            const { data: componentsData } = await getComponents({
              variables: {
                where: {
                  key_IN: componentKeys,
                },
              },
            });

            componentsData?.components?.forEach((component: any) => {
              const warehouseAssets = warehouse.Assets.filter((a: any) => a.referenceId === component.key);

              let unit = "-";
              if (component?.ComponentType?.[0]?.measurementUnitByMeasurementUnits) {
                const measurementUnit = component.ComponentType[0].measurementUnitByMeasurementUnits.find(
                  (mu: any) => mu.language === language,
                );
                unit = measurementUnit?.name || "-";
              }

              warehouseAssets.forEach((warehouseAsset: any) => {
                const assetAmount = warehouseAsset?.amount || 0;
                const assetThreshold = thresholdsMap.get(component.key) || null;
                const assetThresholdStatus = getThresholdStatus(assetAmount, assetThreshold);

                allAssetDetails.push({
                  uid: component.id,
                  warehouseCode: warehouse.code,
                  warehouseName: warehouse.name,
                  warehouseType: warehouse.type,
                  materialName: component.name,
                  amount: assetAmount,
                  type: "component",
                  LOT: warehouseAsset?.LOT || "-",
                  serialNumber: warehouseAsset?.serialNumber || "-",
                  expireDate: warehouseAsset?.expireDate,
                  description: component.description,
                  createdAt: warehouseAsset?.createdAt,
                  unit: unit,
                  threshold: assetThreshold,
                  thresholdStatus: assetThresholdStatus,
                  referenceId: component.key,
                });
              });
            });
          }

          if (spareKeys.length > 0) {
            const { data: sparesData } = await getSpares({
              variables: {
                where: {
                  key_IN: spareKeys,
                },
              },
            });

            sparesData?.assetSpares?.forEach((spare: any) => {
              const warehouseAssets = warehouse.Assets.filter((a: any) => a.referenceId === spare.key);

              let unit = "-";
              if (spare?.assetType?.[0]?.measurementUnitByMeasurementUnits) {
                const measurementUnit = spare.assetType[0].measurementUnitByMeasurementUnits.find(
                  (mu: any) => mu.language === language,
                );
                unit = measurementUnit?.name || "-";
              }

              warehouseAssets.forEach((warehouseAsset: any) => {
                const assetAmount = warehouseAsset?.amount || 0;
                const assetThreshold = thresholdsMap.get(spare.key) || null;
                const assetThresholdStatus = getThresholdStatus(assetAmount, assetThreshold);

                allAssetDetails.push({
                  uid: spare.id,
                  warehouseCode: warehouse.code,
                  warehouseName: warehouse.name,
                  warehouseType: warehouse.type,
                  materialName: spare.name,
                  amount: assetAmount,
                  type: "spare",
                  LOT: warehouseAsset?.LOT || "-",
                  serialNumber: warehouseAsset?.serialNumber || "-",
                  expireDate: warehouseAsset?.expireDate,
                  description: spare.description,
                  createdAt: warehouseAsset?.createdAt,
                  unit: unit,
                  threshold: assetThreshold,
                  thresholdStatus: assetThresholdStatus,
                  referenceId: spare.key,
                });
              });
            });
          }

          if (resourceKeys.length > 0) {
            const { data: resourcesData } = await getResources({
              variables: {
                resourcesWhere2: {
                  key_IN: resourceKeys,
                },
              },
            });

            resourcesData?.resources?.forEach((resource: any) => {
              const warehouseAssets = warehouse.Assets.filter((a: any) => a.referenceId === resource.key);

              let unit = "-";
              if (resource?.assetType?.[0]?.measurementUnitByMeasurementUnits) {
                const measurementUnit = resource.assetType[0].measurementUnitByMeasurementUnits.find(
                  (mu: any) => mu.language === language,
                );
                unit = measurementUnit?.name || "-";
              }

              warehouseAssets.forEach((warehouseAsset: any) => {
                const assetAmount = warehouseAsset?.amount || 0;
                const assetThreshold = thresholdsMap.get(resource.key) || null;
                const assetThresholdStatus = getThresholdStatus(assetAmount, assetThreshold);

                allAssetDetails.push({
                  uid: resource.id,
                  warehouseCode: warehouse.code,
                  warehouseName: warehouse.name,
                  warehouseType: warehouse.type,
                  materialName: resource.name,
                  amount: assetAmount,
                  type: "resource",
                  LOT: warehouseAsset?.LOT || "-",
                  serialNumber: warehouseAsset?.serialNumber || "-",
                  expireDate: warehouseAsset?.expireDate,
                  description: resource.description,
                  createdAt: warehouseAsset?.createdAt,
                  unit: unit,
                  threshold: assetThreshold,
                  thresholdStatus: assetThresholdStatus,
                  referenceId: resource.key,
                });
              });
            });
          }
        }

        const treeData = transformToTreeData(allAssetDetails);
        setTableData(treeData);
        setFilteredData(treeData);
      } catch (error) {
        console.error("Error fetching asset details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAssetDetails();
  }, [warehouseData, getComponents, getSpares, getResources, getStockThresholds, uid, t]);

  const isDateInRange = (dateStr: string | null | undefined, range: (Date | null)[] | null): boolean => {
    if (!dateStr || !range || range.length < 2) return true;
    const from = range[0];
    const to = range[1];
    if (!from && !to) return true;
    const d = new Date(dateStr.includes("Z") ? dateStr : dateStr + "Z");
    const fromTime = from ? new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime() : null;
    const toTime = to
      ? new Date(to.getFullYear(), to.getMonth(), to.getDate(), 23, 59, 59, 999).getTime()
      : null;
    if (fromTime != null && d.getTime() < fromTime) return false;
    if (toTime != null && d.getTime() > toTime) return false;
    return true;
  };

  useEffect(() => {
    let data = tableData;

    // Stok eşik durumu filtresi
    if (thresholdFilter) {
      data = data.filter((node: any) => {
        const status = node.data?.thresholdStatus?.status || "undefined";
        return status === thresholdFilter;
      });
    }

    // Malzeme türü filtresi
    if (typeFilter) {
      data = data.filter((node: any) => {
        const type = node.data?.type;
        return type === typeFilter;
      });
    }

    // Expire date range: parent'ı tut eğer en az bir child'ın expireDate'i aralıkta ise; child'ları filtrele
    if (expireDateRangeFilter && expireDateRangeFilter.length === 2 && (expireDateRangeFilter[0] || expireDateRangeFilter[1])) {
      data = data
        .map((node: any) => {
          if (!node.children || node.children.length === 0) return node;
          const filteredChildren = node.children.filter((child: any) =>
            isDateInRange(child.data?.expireDate, expireDateRangeFilter),
          );
          if (filteredChildren.length === 0) return null;
          return { ...node, children: filteredChildren };
        })
        .filter(Boolean);
    }

    // Amount range (parent row has amount as total)
    if (amountMinFilter != null) {
      data = data.filter((node: any) => (node.data?.amount ?? 0) >= amountMinFilter);
    }
    if (amountMaxFilter != null) {
      data = data.filter((node: any) => (node.data?.amount ?? 0) <= amountMaxFilter);
    }

    // Unit (contains, case-insensitive)
    if (unitFilter.trim()) {
      const u = unitFilter.trim().toLowerCase();
      data = data.filter((node: any) => (node.data?.unit || "").toLowerCase().includes(u));
    }

    // Created at range
    if (createdAtRangeFilter && createdAtRangeFilter.length === 2 && (createdAtRangeFilter[0] || createdAtRangeFilter[1])) {
      data = data.filter((node: any) => isDateInRange(node.data?.createdAt, createdAtRangeFilter));
    }

    // Global text filter
    // Son kullanma tarihi aralığı filtresi (child satırlar baz alınır)
    if (expireDateRange && expireDateRange[0]) {
      const [startDate, endDate] = expireDateRange;
      const isInRange = (rawDate?: string | null) => {
        if (!rawDate) return false;
        const dateStr = rawDate.includes("Z") ? rawDate : rawDate + "Z";
        const d = new Date(dateStr);
        if (Number.isNaN(d.getTime())) return false;
        if (endDate) return d >= startDate && d <= endDate;
        return d >= startDate;
      };

      data = data.filter((node: any) => {
        if (!node.children || node.children.length === 0) return false;
        return node.children.some((child: any) => isInRange(child?.data?.expireDate));
      });
    }

    // Ardından global text filter'i uygula.
    if (!globalFilter || globalFilter.trim() === "") {
      setFilteredData(data);
      return;
    }

    const filterValue = globalFilter.toLowerCase().trim();
    const filtered = data.filter((node: any) => {
      const rowData = node.data;
      const materialName = (rowData.materialName || "").toLowerCase();
      const type = (rowData.type || "").toLowerCase();
      const lot = (rowData.LOT || "").toLowerCase();

      if (materialName.includes(filterValue) || type.includes(filterValue) || lot.includes(filterValue)) {
        return true;
      }

      if (node.children) {
        const hasMatchingChild = node.children.some((child: any) => {
          const childData = child.data;
          const childMaterialName = (childData.materialName || "").toLowerCase();
          const childLot = (childData.LOT || "").toLowerCase();
          return childMaterialName.includes(filterValue) || childLot.includes(filterValue);
        });
        return hasMatchingChild;
      }

      return false;
    });

    setFilteredData(filtered);
  }, [
    globalFilter,
    tableData,
    thresholdFilter,
    typeFilter,
    expireDateRangeFilter,
    amountMinFilter,
    amountMaxFilter,
    unitFilter,
    createdAtRangeFilter,
    expireDateRange
  ]);

  const transformToTreeData = (flatData: any[]) => {
    const groupedByMaterial: Record<string, any[]> = {};

    flatData.forEach((item) => {
      const key = `${item.materialName}_${item.uid}`;
      if (!groupedByMaterial[key]) {
        groupedByMaterial[key] = [];
      }
      groupedByMaterial[key].push(item);
    });

    const treeNodes = Object.entries(groupedByMaterial).map(([key, items], index) => {
      const firstItem = items[0];

      const totalAmount = items.reduce((sum, item) => sum + (item.amount || 0), 0);
      const parentThreshold = firstItem.threshold || null;
      const parentThresholdStatus = getThresholdStatus(totalAmount, parentThreshold);

      const children = items.map((item, childIndex) => ({
        key: `${key}_${childIndex}`,
        data: {
          ...item,
          isChild: true,
          materialName: `${item.expireDate ? format(new Date(item.expireDate.includes("Z") ? item.expireDate : item.expireDate + "Z"), "dd.MM.yyyy") : "-"} / LOT: ${item.LOT || "-"}`,
        },
      }));

      return {
        key: `${key}_parent`,
        data: {
          uid: firstItem.uid,
          warehouseCode: firstItem.warehouseCode,
          warehouseName: firstItem.warehouseName,
          warehouseType: firstItem.warehouseType,
          materialName: firstItem.materialName,
          amount: totalAmount,
          type: firstItem.type,
          unit: firstItem.unit,
          LOT: "",
          expireDate: null,
          description: firstItem.description,
          createdAt: firstItem.createdAt,
          isParent: true,
          childCount: children.length,
          threshold: parentThreshold,
          thresholdStatus: parentThresholdStatus,
          referenceId: firstItem.referenceId,
        },
        children: children,
      };
    });

    return treeNodes;
  };

  // type TagSeverity = "info" | "warning" | "success" | "danger" | null | undefined;

  // const typeSeverityMap: Record<string, TagSeverity> = {
  //   resource: "info",
  //   spare: "warning",
  //   component: "success",
  // };

  const typeBodyTemplate = (node: any) => {
    const rowData = node.data;
    if (rowData.isChild) return null;
    return t(rowData.type);
    // const severity = typeSeverityMap[rowData.type] ?? null;
    // return <Tag value={t(rowData.type)} severity={severity} />;
  };

  const materialNameBodyTemplate = (node: any) => {
    return node.data.materialName;
  };

  const amountBodyTemplate = (node: any) => {
    return node.data.amount || 0;
  };

  const lotBodyTemplate = (node: any) => {
    const rowData = node.data;
    if (rowData.isParent) return null;
    return rowData.LOT || "-";
  };

  const dateBodyTemplate = (node: any) => {
    const rowData = node.data;
    if (rowData.isParent) return null;
    if (!rowData.expireDate) return "-";
    const dateStr = rowData.expireDate.includes("Z") ? rowData.expireDate : rowData.expireDate + "Z";
    const date = new Date(dateStr);
    return format(date, "dd/MM/yyyy");
  };

  const unitBodyTemplate = (node: any) => {
    const rowData = node.data;
    if (rowData.isChild) return null;
    return rowData.unit || "-";
  };

  const createdAtBodyTemplate = (node: any) => {
    const rowData = node.data;
    if (rowData.isChild || !rowData.createdAt) return null;
    const dateStr = rowData.createdAt.includes("Z") ? rowData.createdAt : rowData.createdAt + "Z";
    const date = new Date(dateStr);
    return format(date, "dd/MM/yyyy HH:mm");
  };

  const thresholdStatusBodyTemplate = (node: any) => {
    const rowData = node.data;
    const thresholdStatus = rowData.thresholdStatus;
    if (rowData.isChild) {
      return null;
    }
    if (!thresholdStatus || thresholdStatus.status === "undefined") {
      return (
        <Tag
          value={thresholdStatus?.label || t("Undefined")}
          style={{ backgroundColor: "#6c757d", color: "#fff", border: "1px solid #6c757d" }}
        />
      );
    }

    if (thresholdStatus.status === "excess") {
      // Custom yellow styling for Excess Stock
      return (
        <Tag
          value={thresholdStatus.label}
          style={{ backgroundColor: "#ffc107", color: "#000", border: "1px solid #ffc107" }}
        />
      );
    }

    if (thresholdStatus.severity) {
      return <Tag value={thresholdStatus.label} severity={thresholdStatus.severity} />;
    }

    return <Tag value={thresholdStatus.label} severity="info" />;
  };

  const thresholdFilterOptions = [
    { label: t("Critical"), value: "critical" },
    { label: t("Warning"), value: "warning" },
    { label: t("Normal"), value: "normal" },
    { label: t("Excess Stock"), value: "excess" },
    { label: t("Undefined"), value: "undefined" },
  ];

  const thresholdStatusHeader = (
    <div className="flex align-items-center gap-2">
      <span>{t("Stock Threshold Status")}</span>
      <i
        className="pi pi-filter cursor-pointer"
        onClick={(e) => thresholdFilterPanelRef.current?.toggle(e)}
      />
    </div>
  );

  const typeFilterOptions = [
    { label: t("Component"), value: "component" },
    { label: t("Spare"), value: "spare" },
    { label: t("resource"), value: "resource" },
  ];

  const handleStockStatusSearch = () => {
    setGlobalFilter(searchPanelFilters.materialName);
    setTypeFilter(searchPanelFilters.type);
    setThresholdFilter(searchPanelFilters.thresholdStatus);
    setExpireDateRangeFilter(searchPanelFilters.expireDateRange);
    const min = searchPanelFilters.amountMin.trim();
    const max = searchPanelFilters.amountMax.trim();
    const minNum = min === "" ? null : parseFloat(min);
    const maxNum = max === "" ? null : parseFloat(max);
    setAmountMinFilter(minNum != null && !isNaN(minNum) ? minNum : null);
    setAmountMaxFilter(maxNum != null && !isNaN(maxNum) ? maxNum : null);
    setUnitFilter(searchPanelFilters.unit);
    setCreatedAtRangeFilter(searchPanelFilters.createdAtRange);
  };

  const handleStockStatusClearFilters = () => {
    setSearchPanelFilters({
      materialName: "",
      type: undefined,
      thresholdStatus: undefined,
      expireDateRange: null,
      amountMin: "",
      amountMax: "",
      unit: "",
      createdAtRange: null,
    });
    setGlobalFilter("");
    setTypeFilter(undefined);
    setThresholdFilter(undefined);
    setExpireDateRangeFilter(null);
    setAmountMinFilter(null);
    setAmountMaxFilter(null);
    setUnitFilter("");
    setCreatedAtRangeFilter(null);
  };

  const materialTypeHeader = (
    <div className="flex align-items-center gap-2">
      <span>{t("Material Type")}</span>
      <i
        className="pi pi-filter cursor-pointer"
        onClick={(e) => typeFilterPanelRef.current?.toggle(e)}
      />
    </div>
  );

  const expireDateHeader = (
    <div className="flex align-items-center gap-2">
      <span>{t("Expire Date")}</span>
      <i
        className="pi pi-filter cursor-pointer"
        onClick={(e) => expireDateFilterPanelRef.current?.toggle(e)}
      />
    </div>
  );

  const header = (
    <div className="flex justify-content-between align-items-center">
      <h5 className="m-0">{t("Stock Status")}</h5>
      <span className="p-input-icon-left">
        <i className="pi pi-search" />
        <InputText
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder={t("Search")}
          style={{ width: "300px" }}
        />
      </span>
    </div>
  );

  return (
    <div>
      <Panel
        headerTemplate={(options) => {
          const toggleIcon = options.collapsed ? "pi pi-chevron-down" : "pi pi-chevron-up";
          const className = `${options.className} justify-content-start`;
          const titleClassName = `${options.titleClassName} ml-2 text-color`;
          const style = { fontSize: "1rem" };

          return (
            <div className={className}>
              <button className={options.togglerClassName} onClick={options.onTogglerClick}>
                <span className={toggleIcon}></span>
              </button>
              <span className={titleClassName} style={style}>
                {t("Search Filters")}
              </span>
            </div>
          );
        }}
        toggleable
        collapsed={true}
      >
        <div className="formgrid grid">
          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Material Name")}
            </h5>
            <InputText
              value={searchPanelFilters.materialName}
              onChange={(e) =>
                setSearchPanelFilters((prev) => ({ ...prev, materialName: e.target.value }))
              }
              style={{ width: "100%" }}
            />
          </div>
          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Material Type")}
            </h5>
            <Dropdown
              value={searchPanelFilters.type}
              options={typeFilterOptions}
              optionLabel="label"
              optionValue="value"
              onChange={(e) => setSearchPanelFilters((prev) => ({ ...prev, type: e.value }))}
              style={{ width: "100%" }}
              placeholder={t("Select")}
              showClear
            />
          </div>
          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Stock Threshold Status")}
            </h5>
            <Dropdown
              value={searchPanelFilters.thresholdStatus}
              options={thresholdFilterOptions}
              onChange={(e) =>
                setSearchPanelFilters((prev) => ({ ...prev, thresholdStatus: e.value }))
              }
              style={{ width: "100%" }}
              placeholder={t("Select")}
              showClear
            />
          </div>
          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Expire Date")}
            </h5>
            <Calendar
              value={searchPanelFilters.expireDateRange?.filter((d): d is Date => d != null) ?? undefined}
              onChange={(e) =>
                setSearchPanelFilters((prev) => ({ ...prev, expireDateRange: e.value as (Date | null)[] | null }))
              }
              selectionMode="range"
              dateFormat="dd/mm/yy"
              showIcon
              readOnlyInput
              hideOnDateTimeSelect={true}
              style={{ width: "100%" }}
              placeholder={t("Select")}
            />
          </div>
          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Amount")} ({t("Min")})
            </h5>
            <InputText
              type="number"
              value={searchPanelFilters.amountMin}
              onChange={(e) =>
                setSearchPanelFilters((prev) => ({ ...prev, amountMin: e.target.value }))
              }
              style={{ width: "100%" }}
              placeholder={t("Min")}
            />
          </div>
          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Amount")} ({t("Max")})
            </h5>
            <InputText
              type="number"
              value={searchPanelFilters.amountMax}
              onChange={(e) =>
                setSearchPanelFilters((prev) => ({ ...prev, amountMax: e.target.value }))
              }
              style={{ width: "100%" }}
              placeholder={t("Max")}
            />
          </div>
          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Unit")}
            </h5>
            <InputText
              value={searchPanelFilters.unit}
              onChange={(e) =>
                setSearchPanelFilters((prev) => ({ ...prev, unit: e.target.value }))
              }
              style={{ width: "100%" }}
            />
          </div>
          <div className="field col-12 md:col-3">
            <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
              {t("Created At")}
            </h5>
            <Calendar
              value={searchPanelFilters.createdAtRange?.filter((d): d is Date => d != null) ?? undefined}
              onChange={(e) =>
                setSearchPanelFilters((prev) => ({ ...prev, createdAtRange: e.value as (Date | null)[] | null }))
              }
              selectionMode="range"
              dateFormat="dd/mm/yy"
              showIcon
              readOnlyInput
              hideOnDateTimeSelect={true}
              style={{ width: "100%" }}
              placeholder={t("Select")}
            />
          </div>
        </div>
        <div className="flex justify-content-end gap-2 mt-2">
          <Button
            type="button"
            label={t("Clear")}
            icon="pi pi-times"
            className="p-button-text"
            onClick={handleStockStatusClearFilters}
          />
          <Button
            type="button"
            label={t("Search")}
            icon="pi pi-search"
            onClick={handleStockStatusSearch}
          />
        </div>
      </Panel>
      <div className="card mt-3">
      <TreeTable
        value={filteredData}
        expandedKeys={expandedKeys}
        onToggle={(e) => setExpandedKeys(e.value)}
        loading={loading || warehouseLoading}
        className="w-full"
        sortMode="single"
        paginator
        rows={10}
        rowsPerPageOptions={[5, 10, 25, 50]}
        header={header}
      >
        <Column
          field="materialName"
          header={t("Material Name")}
          expander
          body={materialNameBodyTemplate}
          style={{ minWidth: "250px" }}
        />
        <Column
          field="amount"
          header={t("Amount")}
          body={amountBodyTemplate}
          style={{ width: "120px" }}
          sortable
        />
        <Column field="unit" header={t("Unit")} body={unitBodyTemplate} style={{ width: "120px" }} />
        <Column field="type" header={materialTypeHeader} body={typeBodyTemplate} style={{ width: "180px" }} />
        <Column
          field="thresholdStatus"
          header={thresholdStatusHeader}
          body={thresholdStatusBodyTemplate}
          style={{ width: "180px" }}
        />
        <Column field="LOT" header={t("LOT")} body={lotBodyTemplate} style={{ width: "150px" }} />
        <Column
          field="expireDate"
          header={expireDateHeader}
          body={dateBodyTemplate}
          style={{ width: "150px" }}
          sortable
        />
        <Column
          field="createdAt"
          header={t("Created At")}
          body={createdAtBodyTemplate}
          style={{ width: "180px" }}
          sortable
        />
      </TreeTable>
      <OverlayPanel ref={thresholdFilterPanelRef} dismissable showCloseIcon>
        <div className="flex flex-column gap-2" style={{ minWidth: "200px" }}>
          <span className="text-sm font-semibold mb-1">{t("Stock Threshold Status")}</span>
          <Dropdown
            value={thresholdFilter}
            options={thresholdFilterOptions}
            onChange={(e) => {
              setThresholdFilter(e.value);
            }}
            placeholder={t("Select")}
            className="w-full"
            showClear
          />
        </div>
      </OverlayPanel>
      <OverlayPanel ref={typeFilterPanelRef} dismissable showCloseIcon>
        <div className="flex flex-column gap-2" style={{ minWidth: "200px" }}>
          <span className="text-sm font-semibold mb-1">{t("Material Type")}</span>
          <Dropdown
            value={typeFilter}
            options={typeFilterOptions}
            optionLabel="label"
            optionValue="value"
            onChange={(e) => {
              setTypeFilter(e.value);
            }}
            placeholder={t("Select")}
            className="w-full"
            showClear
          />
        </div>
      </OverlayPanel>
      <OverlayPanel ref={expireDateFilterPanelRef} dismissable showCloseIcon>
        <div className="flex flex-column gap-2" style={{ minWidth: "240px" }}>
          <span className="text-sm font-semibold mb-1">{t("Expire Date")}</span>
          <Calendar
            value={expireDateRange}
            onChange={(e) => setExpireDateRange(e.value as Date[] | null)}
            selectionMode="range"
            dateFormat="dd/mm/yy"
            showIcon
            showButtonBar
            locale={language}
            readOnlyInput
          />
        </div>
      </OverlayPanel>
      </div>
    </div>
  );
}
