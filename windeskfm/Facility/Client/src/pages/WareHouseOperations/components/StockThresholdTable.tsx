import { useState, useEffect, useRef, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputSwitch } from "primereact/inputswitch";
import { Card } from "primereact/card";
import { Menu } from "primereact/menu";
import { SignumGeneralDialog, SignumDeleteDialog, SignumConfirmDialog } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import AlarmSettingsContent from "./AlarmSettingsContent";
import { StockThresholdFilters, ThresholdRow } from "./StockThresholdFilters";
import { gql, useMutation, useLazyQuery } from "@apollo/client";
import { useWarehousesQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";
import { useGetUsersWithoutWorkspacesByIdLazyQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { useStockThresholdMutation } from "@/graphql/mutations/warehouse/warehouseStockThreshold.mutation.hooks";
import { useStockThresholdsQuery } from "@/graphql/queries/warehouse/warehouseStockThreshold.queries.general.hooks";
import { useGetComponentsByKeysLazyQuery } from "@/graphql/queries/asset/components.queries.general.hooks";
import { useAssetSparesLazyQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import { useResourcesLazyQuery } from "@/graphql/queries/asset/resource.queries.general.hooks";
import { useAppSelector } from "@/app/hook";
import "../styles/warehouse.scss";
import { SortDirection } from "@/Enums/Common/common.enum";
import { UPDATE_STOCK_THRESHOLD } from "@/graphql/mutations/warehouse/stockThreshold.mutation.general";
import { CREATE_ALARM_SETTINGS } from "@/graphql/mutations/warehouse/alarmSettings.mutation";
import { GET_ALARM_SETTINGS } from "@/graphql/queries/warehouse/alarmSettings.queries.general";

export default function StockThresholdTable() {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);
  const sessionUser = auth.auth;
  const sessionUserId = auth.auth.id;
  const sessionUserRoles = sessionUser?.roles || [];

  const isAdmin = sessionUserRoles.some((role: string) => role === "admin");

  const [rowCount, setRowCount] = useState<number>(1);
  const [thresholdData, setThresholdData] = useState<ThresholdRow[]>([{ id: 1 }]);
  const [baseThresholdData, setBaseThresholdData] = useState<ThresholdRow[]>([]);
  const [isFilterActive, setIsFilterActive] = useState(false);
  const [availableMaterials, setAvailableMaterials] = useState<{ [key: number]: any[] }>({});
  const [materialsLoading, setMaterialsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [alarmDialogVisible, setAlarmDialogVisible] = useState(false);
  const [selectedRowForAlarm, setSelectedRowForAlarm] = useState<ThresholdRow | null>(null);
  const [delDia, setDelDia] = useState(false);
  const [selectedThresholdToDelete, setSelectedThresholdToDelete] = useState<ThresholdRow | null>(null);
  const [confirmAlarm, setConfirmAlarm] = useState(false);
  const [pendingAlarmChange, setPendingAlarmChange] = useState<{ rowData: ThresholdRow; value: boolean } | null>(null);
  const [editingRows, setEditingRows] = useState<Set<number>>(new Set());
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const menuRefs = useRef<{ [key: number]: Menu | null }>({});
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);

  const [fetchUsers] = useGetUsersWithoutWorkspacesByIdLazyQuery();

  const [updateStockThreshold, { loading: deletingThreshold }] = useMutation(UPDATE_STOCK_THRESHOLD);
  const [createAlarmSettings, { loading: savingAlarmSettings }] = useMutation(CREATE_ALARM_SETTINGS);
  const [fetchAlarmSettings, { loading: loadingAlarmSettings }] = useLazyQuery(GET_ALARM_SETTINGS);

  const [alarmSettings, setAlarmSettings] = useState<{
    min: {
      email: boolean;
      sms: boolean;
      notification: boolean;
      emailUserUids: any[];
      smsUserUids: any[];
      notificationUserUids: any[];
    };
    critic: {
      email: boolean;
      sms: boolean;
      notification: boolean;
      emailUserUids: any[];
      smsUserUids: any[];
      notificationUserUids: any[];
    };
    max: {
      email: boolean;
      sms: boolean;
      notification: boolean;
      emailUserUids: any[];
      smsUserUids: any[];
      notificationUserUids: any[];
    };
  }>({
    min: {
      email: false,
      sms: false,
      notification: false,
      emailUserUids: [],
      smsUserUids: [],
      notificationUserUids: [],
    },
    critic: {
      email: false,
      sms: false,
      notification: false,
      emailUserUids: [],
      smsUserUids: [],
      notificationUserUids: [],
    },
    max: {
      email: false,
      sms: false,
      notification: false,
      emailUserUids: [],
      smsUserUids: [],
      notificationUserUids: [],
    },
  });

  const [fetchComponents] = useGetComponentsByKeysLazyQuery();
  const [fetchSpares] = useAssetSparesLazyQuery();
  const [fetchResources] = useResourcesLazyQuery();
  const [createStockThreshold, { loading: savingThreshold }] = useStockThresholdMutation();

  const {
    data: stockThresholdsData,
    loading: thresholdsLoading,
    refetch: refetchThresholds,
  } = useStockThresholdsQuery({
    variables: {
      where: {
        isDeleted: false,
      },
      options: {
        sort: [
          {
            updatedAt: SortDirection.Desc,
          },
        ],
      },
    },
  });

  const stockThresholds = useMemo(
    () => stockThresholdsData?.stockThresholds || [],
    [stockThresholdsData?.stockThresholds],
  );

  const { data: warehousesData, loading: warehousesLoading } = useWarehousesQuery({
    variables: {
      where: {
        isDeleted: false,
        status: true,
        ...(isAdmin ? {} : { Users_SOME: { referenceId: sessionUserId || null } }),
      },
      assetsWhere2: {
        isDeleted: false,
      },
    },
  });

  const warehouses = useMemo(() => warehousesData?.warehouses || [], [warehousesData?.warehouses]);

  const loadAvailableUsers = async () => {
    try {
      setUsersLoading(true);
      const result = await fetchUsers({
        variables: {
          options: {
            limit: 800,
            offset: 0,
            sort: [{ username: SortDirection.Asc }],
          },
        },
      });

      const source = result?.data?.users || [];
      const fetched = source.flatMap((u: any) => u.parentOfUsers || []).filter(Boolean);
      setAvailableUsers(fetched);
    } catch (error) {
      console.error("Error loading users:", error);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    loadAvailableUsers();
  }, []);

  const formatThresholdData = async (
    thresholds: any[],
  ): Promise<{ formattedData: ThresholdRow[]; materialsMap: { [key: number]: any[] } }> => {
    if (!thresholds || thresholds.length === 0 || warehouses.length === 0) {
      return { formattedData: [], materialsMap: {} };
    }

    const materialTypes = new Set<string>();
    const materialKeysByType: { [key: string]: Set<string> } = {
      component: new Set(),
      spare: new Set(),
      resource: new Set(),
    };

    thresholds.forEach((threshold: any) => {
      const asset = threshold.Assets?.[0];
      if (asset?.type && asset?.referenceId) {
        const type = asset.type;
        materialTypes.add(type);
        if (materialKeysByType[type]) {
          materialKeysByType[type].add(asset.referenceId);
        }
      }
    });

    const fetchPromises: Promise<any>[] = [];

    if (materialTypes.has("component")) {
      fetchPromises.push(
        fetchComponents({
          variables: {
            where: { isDeleted: false },
            measurementUnitByMeasurementUnitsWhere2: { language: language },
          },
        }).then((result) => ({
          type: "component",
          data: result?.data?.components || [],
        })),
      );
    }

    if (materialTypes.has("spare")) {
      fetchPromises.push(
        fetchSpares({
          variables: {
            where: { isDeleted: false },
            measurementUnitByMeasurementUnitsWhere2: { language: language },
          },
        }).then((result) => ({
          type: "spare",
          data: result?.data?.assetSpares || [],
        })),
      );
    }

    if (materialTypes.has("resource")) {
      fetchPromises.push(
        fetchResources({
          variables: {
            resourcesWhere2: { isDeleted: false },
            measurementUnitByMeasurementUnitsWhere2: { language: language },
          },
        }).then((result) => ({
          type: "resource",
          data: result?.data?.resources || [],
        })),
      );
    }

    const materialResults = await Promise.all(fetchPromises);

    const materialsByType: { [key: string]: any[] } = {};
    const materialsByKey: { [key: string]: any } = {};

    materialResults.forEach((result) => {
      materialsByType[result.type] = result.data;
      result.data.forEach((material: any) => {
        materialsByKey[`${result.type}:${material.key}`] = material;
      });
    });

    const formattedData: ThresholdRow[] = [];
    const materialsMap: { [key: number]: any[] } = {};

    thresholds.forEach((threshold: any, index: number) => {
      const warehouseData = threshold.Warehouse?.[0];
      const asset = threshold.Assets?.[0];

      if (warehouseData) {
        const rowId = index + 1;
        const fullWarehouse = warehouses.find((w) => w.uid === warehouseData.uid);

        if (!fullWarehouse) return;

        let material: any = null;
        let materialType: string | undefined = undefined;

        if (asset) {
          materialType = asset.type || undefined;
          const materialKey = `${materialType}:${asset.referenceId}`;
          const foundMaterial = materialsByKey[materialKey];

          if (foundMaterial) {
            material = {
              ...foundMaterial,
              assetReferenceId: asset.referenceId,
            };
          }
        }

        formattedData.push({
          id: rowId,
          uid: threshold.uid,
          warehouse: fullWarehouse,
          materialType: materialType,
          material: material,
          min: threshold.min?.toString() || "",
          max: threshold.max?.toString() || "",
          critic: threshold.critic?.toString() || "",
          alarm: threshold.alarm || false,
        });

        if (materialType && fullWarehouse) {
          const warehouseAssets = fullWarehouse.Assets || [];
          const materialsInWarehouse = warehouseAssets
            .filter((a: any) => a.type === materialType)
            .map((a: any) => {
              const mat = materialsByKey[`${materialType}:${a.referenceId}`];
              if (mat) {
                return {
                  ...mat,
                  assetReferenceId: a.referenceId,
                };
              }
              return null;
            })
            .filter((m: any) => m !== null);

          materialsMap[rowId] = materialsInWarehouse;
        }
      }
    });

    return { formattedData, materialsMap };
  };

  useEffect(() => {
    if (thresholdsLoading || warehousesLoading) return;

    const loadThresholdData = async () => {
      const { formattedData, materialsMap } = await formatThresholdData(stockThresholds);

      setBaseThresholdData(formattedData);
      setThresholdData((prev) => (isFilterActive ? prev : formattedData));
      setAvailableMaterials(materialsMap);
      setRowCount(formattedData.length);
    };

    loadThresholdData();
  }, [stockThresholds, warehouses, language, thresholdsLoading, warehousesLoading, isFilterActive]);

  const materialTypeOptions = [
    { name: t("Resource"), value: "resource" },
    { name: t("Component"), value: "component" },
    { name: t("Spare"), value: "spare" },
  ];

  const loadMaterials = async (warehouseUid: string, materialType: string, rowId: number) => {
    try {
      setMaterialsLoading(true);
      let materials: any[] = [];

      const selectedWarehouse = warehouses.find((w) => w.uid === warehouseUid);
      const warehouseAssets = selectedWarehouse?.Assets || [];

      if (materialType === "component") {
        const result = await fetchComponents({
          variables: {
            where: {
              isDeleted: false,
            },
            measurementUnitByMeasurementUnitsWhere2: {
              language: language,
            },
          },
        });
        materials = result?.data?.components || [];
      } else if (materialType === "spare") {
        const result = await fetchSpares({
          variables: {
            where: {
              isDeleted: false,
            },
            measurementUnitByMeasurementUnitsWhere2: {
              language: language,
            },
          },
        });
        materials = result?.data?.assetSpares || [];
      } else if (materialType === "resource") {
        const result = await fetchResources({
          variables: {
            resourcesWhere2: {
              isDeleted: false,
            },
            measurementUnitByMeasurementUnitsWhere2: {
              language: language,
            },
          },
        });
        materials = result?.data?.resources || [];
      }

      const materialsInWarehouse = materials
        .map((material) => {
          const assetInWarehouse = warehouseAssets.find(
            (asset) => asset.type === materialType && asset.referenceId === material.key,
          );
          if (assetInWarehouse) {
            return {
              ...material,
              assetReferenceId: assetInWarehouse.referenceId,
            };
          }
          return null;
        })
        .filter((m) => m !== null);

      setAvailableMaterials((prev) => ({
        ...prev,
        [rowId]: materialsInWarehouse,
      }));
    } catch (error) {
      console.error("Error loading materials:", error);
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to load materials"),
        life: 3000,
      });
    } finally {
      setMaterialsLoading(false);
    }
  };

  const handleInputChange = (rowIndex: number, field: string, value: any) => {
    const updatedData = [...thresholdData];
    updatedData[rowIndex] = { ...updatedData[rowIndex], [field]: value };

    if (field === "warehouse" || field === "materialType") {
      updatedData[rowIndex].material = undefined;
      if (updatedData[rowIndex].warehouse && updatedData[rowIndex].materialType) {
        loadMaterials(
          updatedData[rowIndex].warehouse.uid,
          updatedData[rowIndex].materialType!,
          updatedData[rowIndex].id,
        );
      }
    }

    setThresholdData(updatedData);
    setBaseThresholdData((prev) =>
      prev.map((row) => (row.id === updatedData[rowIndex].id ? updatedData[rowIndex] : row)),
    );
  };

  const addNewRow = async () => {
    setEditingRows(new Set());

    const { formattedData, materialsMap } = await formatThresholdData(stockThresholds);

    const originalRowsByUid = new Map<string, ThresholdRow>();
    formattedData.forEach((row) => {
      if (row.uid) {
        originalRowsByUid.set(row.uid, row);
      }
    });

    const newId = rowCount + 1;
    setRowCount(newId);

    setThresholdData((prevData) => {
      const updatedData = prevData.map((row) => {
        if (row.uid) {
          const originalRow = originalRowsByUid.get(row.uid);
          if (originalRow) {
            return { ...originalRow, id: row.id };
          }
        }
        return row;
      });

      return [{ id: newId }, ...updatedData];
    });
    setBaseThresholdData([{ id: newId }, ...formattedData]);

    setAvailableMaterials(materialsMap);
  };

  const deleteRow = (rowId: number) => {
    if (thresholdData.length === 1) {
      toast.current.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("At least one row is required"),
        life: 3000,
      });
      return;
    }
    const filtered = thresholdData.filter((row) => row.id !== rowId);
    setThresholdData(filtered);
    setBaseThresholdData((prev) => prev.filter((row) => row.id !== rowId));
  };

  const findExistingThreshold = (row: ThresholdRow) => {
    const warehouseUid = row.warehouse?.uid;
    const assetReferenceId = row.material?.assetReferenceId || row.material?.key;
    if (!warehouseUid || !assetReferenceId) return null;
    return (
      stockThresholds.find(
        (t: any) => t.Warehouse?.[0]?.uid === warehouseUid && t.Assets?.[0]?.referenceId === assetReferenceId,
      ) || null
    );
  };

  const handleSave = async () => {
    setSubmitted(true);

    const unsavedRows = thresholdData.filter((row) => !row.uid);

    if (unsavedRows.length === 0) {
      toast.current.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("No new rows to save"),
        life: 3000,
      });
      return;
    }

    const invalidRows = unsavedRows.filter(
      (row) => !row.warehouse || !row.materialType || !row.material || !row.min || !row.max || !row.critic,
    );

    if (invalidRows.length > 0) {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Please fill all required fields"),
        life: 3000,
      });
      return;
    }

    const invalidThresholds = unsavedRows.filter((row) => {
      const min = parseFloat(row.min || "0");
      const max = parseFloat(row.max || "0");
      const critic = parseFloat(row.critic || "0");
      return min >= critic || critic >= max;
    });

    if (invalidThresholds.length > 0) {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Min must be less than Critic, and Critic must be less than Max"),
        life: 3000,
      });
      return;
    }

    try {
      for (const row of unsavedRows) {
        const existing = findExistingThreshold(row);
        if (existing && existing.isDeleted === false) {
          await updateStockThreshold({
            variables: {
              where: { uid: existing.uid },
              update: {
                min: parseFloat(row.min || "0"),
                max: parseFloat(row.max || "0"),
                critic: parseFloat(row.critic || "0"),
                alarm: row.alarm || false,
              },
            },
          });
        } else {
          await createStockThreshold({
            variables: {
              input: {
                warehouseUid: row.warehouse.uid,
                assetReferenceId: row.material.assetReferenceId || row.material.key,
                min: parseFloat(row.min || "0"),
                max: parseFloat(row.max || "0"),
                critic: parseFloat(row.critic || "0"),
                alarm: row.alarm || false,
              },
            },
          });
        }
      }

      toast.current.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Stock thresholds saved successfully"),
        life: 3000,
      });

      setSubmitted(false);
      setEditingRows(new Set());
      await refetchThresholds();
    } catch (error) {
      console.error("Error saving threshold data:", error);
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to save stock thresholds"),
        life: 3000,
      });
    }
  };

  const handleConfirmAlarmChange = async () => {
    if (!pendingAlarmChange) return;

    try {
      await updateStockThreshold({
        variables: {
          where: { uid: pendingAlarmChange.rowData.uid },
          update: { alarm: pendingAlarmChange.value },
        },
      });

      toast.current.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Alarm status updated successfully"),
        life: 3000,
      });

      refetchThresholds();
      setConfirmAlarm(false);
      setPendingAlarmChange(null);
    } catch (error) {
      console.error("Error updating alarm status:", error);
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to update alarm status"),
        life: 3000,
      });
      setConfirmAlarm(false);
      setPendingAlarmChange(null);
    }
  };

  const handleUpdateThreshold = async (rowData: ThresholdRow) => {
    if (
      !rowData.warehouse ||
      !rowData.materialType ||
      !rowData.material ||
      !rowData.min ||
      !rowData.max ||
      !rowData.critic
    ) {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Please fill all required fields"),
        life: 3000,
      });
      return;
    }

    const min = parseFloat(rowData.min || "0");
    const max = parseFloat(rowData.max || "0");
    const critic = parseFloat(rowData.critic || "0");

    if (min >= critic || critic >= max) {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Invalid threshold values. Min < Critic < Max"),
        life: 3000,
      });
      return;
    }

    try {
      await updateStockThreshold({
        variables: {
          where: { uid: rowData.uid },
          update: {
            min: min,
            max: max,
            critic: critic,
          },
        },
      });

      toast.current.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Threshold updated successfully"),
        life: 3000,
      });

      setEditingRows((prev) => {
        const newSet = new Set(prev);
        newSet.delete(rowData.id);
        return newSet;
      });

      refetchThresholds();
    } catch (error) {
      console.error("Error updating threshold:", error);
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to update threshold"),
        life: 3000,
      });
    }
  };

  const warehouseTemplate = (rowData: ThresholdRow, options: any) => {
    const rowIndex = thresholdData.findIndex((r) => r.id === rowData.id);
    const isInvalid = submitted && !rowData.warehouse;
    const isEditing = !rowData.uid || editingRows.has(rowData.id);
    return (
      <div className="w-full">
        <Dropdown
          value={rowData.warehouse}
          options={warehouses}
          onChange={(e) => handleInputChange(rowIndex, "warehouse", e.value)}
          optionLabel="name"
          placeholder={t("Select Warehouse")}
          filter
          showClear
          className={`w-full ${isInvalid ? "p-invalid" : ""}`}
          disabled={!isEditing}
          style={!isEditing ? { color: "#586068ff !important", opacity: 0.8 } : undefined}
        />
        {isInvalid && <small className="p-error">{t("Warehouse is required")}</small>}
      </div>
    );
  };

  const materialTypeTemplate = (rowData: ThresholdRow, options: any) => {
    const rowIndex = thresholdData.findIndex((r) => r.id === rowData.id);
    const isInvalid = submitted && !rowData.materialType;
    const isEditing = !rowData.uid || editingRows.has(rowData.id);
    return (
      <div className="w-full">
        <Dropdown
          value={rowData.materialType}
          options={materialTypeOptions}
          onChange={(e) => handleInputChange(rowIndex, "materialType", e.value)}
          optionLabel="name"
          optionValue="value"
          placeholder={t("Select Type")}
          showClear
          className={`w-full ${isInvalid ? "p-invalid" : ""}`}
          disabled={!rowData.warehouse || !isEditing}
          style={!rowData.warehouse || !isEditing ? { color: "#586068ff !important", opacity: 0.8 } : undefined}
        />
        {isInvalid && <small className="p-error">{t("Material Type is required")}</small>}
      </div>
    );
  };

  const materialTemplate = (rowData: ThresholdRow, options: any) => {
    const rowIndex = thresholdData.findIndex((r) => r.id === rowData.id);
    const materials = availableMaterials[rowData.id] || [];
    const isInvalid = submitted && !rowData.material;
    const isEditing = !rowData.uid || editingRows.has(rowData.id);

    return (
      <div className="w-full">
        <Dropdown
          value={rowData.material}
          options={materials}
          onChange={(e) => handleInputChange(rowIndex, "material", e.value)}
          optionLabel="name"
          placeholder={t("Select Material")}
          filter
          showClear
          className={`w-full ${isInvalid ? "p-invalid" : ""}`}
          disabled={!rowData.materialType || !rowData.warehouse || !isEditing}
          style={
            !rowData.materialType || !rowData.warehouse || !isEditing
              ? { color: "#586068ff !important", opacity: 0.8 }
              : undefined
          }
        />
        {isInvalid && <small className="p-error">{t("Material is required")}</small>}
      </div>
    );
  };

  const numericInputTemplate = (rowData: ThresholdRow, field: "min" | "max" | "critic") => {
    const rowIndex = thresholdData.findIndex((r) => r.id === rowData.id);
    const value = rowData[field];
    const isInvalid = submitted && !value;

    let thresholdError = "";
    if (submitted && value) {
      const min = parseFloat(rowData.min || "0");
      const max = parseFloat(rowData.max || "0");
      const critic = parseFloat(rowData.critic || "0");

      if (field === "min" && min >= critic) {
        thresholdError = t("Min must be less than Critic");
      } else if (field === "critic" && (critic <= min || critic >= max)) {
        thresholdError = t("Critic must be between Min and Max");
      } else if (field === "max" && max <= critic) {
        thresholdError = t("Max must be greater than Critic");
      }
    }

    const isEditing = !rowData.uid || editingRows.has(rowData.id);

    return (
      <div className="w-full">
        <InputText
          value={value || ""}
          onChange={(e) => handleInputChange(rowIndex, field, e.target.value)}
          className={`w-full ${isInvalid || thresholdError ? "p-invalid" : ""}`}
          keyfilter="pnum"
          disabled={!isEditing}
          style={!isEditing ? { color: "#586068ff", opacity: 0.8 } : undefined}
        />
        {isInvalid && (
          <small className="p-error">
            {t(field.charAt(0).toUpperCase() + field.slice(1))} {t("is required")}
          </small>
        )}
        {!isInvalid && thresholdError && <small className="p-error">{thresholdError}</small>}
      </div>
    );
  };

  const openAlarmSettings = async (rowData: ThresholdRow) => {
    if (!rowData.uid) return;
    setSelectedRowForAlarm(rowData);

    try {
      const result = await fetchAlarmSettings({
        variables: {
          where: {
            StockThreshold: {
              uid: rowData.uid,
            },
            isDeleted: false,
          },
        },
      });

      const alarmData = result?.data?.alarmSettings || [];

      const newSettings = {
        min: {
          email: false,
          sms: false,
          notification: false,
          emailUserUids: [],
          smsUserUids: [],
          notificationUserUids: [],
        },
        critic: {
          email: false,
          sms: false,
          notification: false,
          emailUserUids: [],
          smsUserUids: [],
          notificationUserUids: [],
        },
        max: {
          email: false,
          sms: false,
          notification: false,
          emailUserUids: [],
          smsUserUids: [],
          notificationUserUids: [],
        },
      };

      alarmData.forEach((alarm: any) => {
        const type = alarm.thresholdType.toLowerCase() as "min" | "critic" | "max";
        if (type === "min" || type === "critic" || type === "max") {
          newSettings[type] = {
            email: alarm.emailFlag || false,
            sms: alarm.smsFlag || false,
            notification: alarm.notificationFlag || false,
            emailUserUids: alarm.emailUserUids || [],
            smsUserUids: alarm.smsUserUids || [],
            notificationUserUids: alarm.notificationUserUids || [],
          };
        }
      });

      setAlarmSettings(newSettings);
    } catch (error) {
      console.error("Error loading alarm settings:", error);
    }

    setAlarmDialogVisible(true);
  };

  const alarmSwitchTemplate = (rowData: ThresholdRow) => {
    const rowIndex = thresholdData.findIndex((r) => r.id === rowData.id);

    return (
      <div className="flex justify-content-center align-items-center gap-2">
        <InputSwitch
          checked={rowData.alarm || false}
          onChange={(e) => {
            if (rowData.uid) {
              setPendingAlarmChange({ rowData, value: !!e.value });
              setConfirmAlarm(true);
            } else {
              handleInputChange(rowIndex, "alarm", e.value);
            }
          }}
          tooltip={rowData.alarm ? t("Alarm Active") : t("Alarm Inactive")}
          tooltipOptions={{ position: "top" }}
        />
        {rowData.uid && (
          <Button
            icon="pi pi-bell"
            className="p-button-rounded p-button-text p-button-outlined stock-threshold-alarm-icon"
            onClick={() => openAlarmSettings(rowData)}
            tooltip={t("Alarm Settings")}
            tooltipOptions={{ position: "top" }}
            aria-label={t("Alarm Settings")}
          />
        )}
      </div>
    );
  };

  const getMenuItems = (rowData: ThresholdRow) => {
    const items = [];

    items.push({
      label: t("Edit"),
      icon: "pi pi-pencil",
      command: () => {
        setEditingRows((prev) => new Set(prev).add(rowData.id));
      },
    });

    items.push({
      label: t("Delete"),
      icon: "pi pi-trash",
      command: () => {
        setSelectedThresholdToDelete(rowData);
        setDelDia(true);
      },
    });

    return items;
  };

  const actionTemplate = (rowData: ThresholdRow) => {
    const isSavedInDB = !!rowData.uid;
    const isEditing = editingRows.has(rowData.id);
    const menuItems = getMenuItems(rowData);

    return (
      <div className="flex justify-content-center align-items-center gap-2">
        {isSavedInDB ? (
          <>
            {isEditing && (
              <>
                <Button
                  icon="pi pi-check"
                  className="p-button-rounded p-button-text p-button-success"
                  onClick={() => handleUpdateThreshold(rowData)}
                  tooltip={t("Save")}
                  tooltipOptions={{ position: "top" }}
                />
                <Button
                  icon="pi pi-times"
                  className="p-button-rounded p-button-text p-button-danger"
                  onClick={async () => {
                    setEditingRows((prev) => {
                      const newSet = new Set(prev);
                      newSet.delete(rowData.id);
                      return newSet;
                    });

                    const { formattedData, materialsMap } = await formatThresholdData(stockThresholds);

                    const originalRowsByUid = new Map<string, ThresholdRow>();
                    formattedData.forEach((row) => {
                      if (row.uid) {
                        originalRowsByUid.set(row.uid, row);
                      }
                    });

                    setThresholdData((prevData) => {
                      return prevData.map((row) => {
                        if (row.uid) {
                          const originalRow = originalRowsByUid.get(row.uid);
                          if (originalRow) {
                            return { ...originalRow, id: row.id };
                          }
                        }
                        return row;
                      });
                    });

                    setAvailableMaterials(materialsMap);
                  }}
                  tooltip={t("Cancel")}
                  tooltipOptions={{ position: "top" }}
                />
              </>
            )}
            {menuItems.length > 0 && (
              <>
                <Menu
                  model={menuItems}
                  popup
                  ref={(el) => (menuRefs.current[rowData.id] = el)}
                  id={`menu-${rowData.id}`}
                />
                <Button
                  icon="pi pi-ellipsis-v"
                  className="p-button-rounded p-button-text"
                  onClick={(e) => menuRefs.current[rowData.id]?.toggle(e)}
                  aria-controls={`menu-${rowData.id}`}
                  aria-haspopup
                />
              </>
            )}
          </>
        ) : (
          <Button
            icon="pi pi-minus"
            className="p-button-rounded p-button-text p-button-danger"
            onClick={() => deleteRow(rowData.id)}
            tooltip={t("Delete")}
            tooltipOptions={{ position: "top" }}
          />
        )}
      </div>
    );
  };

  const hasUnsavedRows = thresholdData.some((row) => !row.uid);

  const handleDeleteThreshold = async () => {
    if (!selectedThresholdToDelete?.uid) return;

    try {
      await updateStockThreshold({
        variables: {
          where: {
            uid: selectedThresholdToDelete.uid,
          },
          update: {
            isDeleted: true,
          },
        },
      });

      toast.current.show({
        severity: "success",
        summary: t("Success"),
        detail: t("Stock threshold deleted successfully"),
        life: 3000,
      });

      setDelDia(false);
      setSelectedThresholdToDelete(null);
      refetchThresholds();
    } catch (error) {
      console.error("Error deleting threshold:", error);
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Failed to delete stock threshold"),
        life: 3000,
      });
      setDelDia(false);
    }
  };

  const handleAlarmDialogSave = async () => {
    if (selectedRowForAlarm) {
      try {
        if (alarmSettings.min.email || alarmSettings.min.sms || alarmSettings.min.notification) {
          await createAlarmSettings({
            variables: {
              input: {
                StockThresholdUID: selectedRowForAlarm.uid,
                thresholdType: "MIN",
                emailFlag: alarmSettings.min.email,
                smsFlag: alarmSettings.min.sms,
                notificationFlag: alarmSettings.min.notification,
                emailUserUids: alarmSettings.min.emailUserUids || [],
                smsUserUids: alarmSettings.min.smsUserUids || [],
                notificationUserUids: alarmSettings.min.notificationUserUids || [],
              },
            },
          });
        }

        if (alarmSettings.critic.email || alarmSettings.critic.sms || alarmSettings.critic.notification) {
          await createAlarmSettings({
            variables: {
              input: {
                StockThresholdUID: selectedRowForAlarm.uid,
                thresholdType: "CRITIC",
                emailFlag: alarmSettings.critic.email,
                smsFlag: alarmSettings.critic.sms,
                notificationFlag: alarmSettings.critic.notification,
                emailUserUids: alarmSettings.critic.emailUserUids || [],
                smsUserUids: alarmSettings.critic.smsUserUids || [],
                notificationUserUids: alarmSettings.critic.notificationUserUids || [],
              },
            },
          });
        }

        if (alarmSettings.max.email || alarmSettings.max.sms || alarmSettings.max.notification) {
          await createAlarmSettings({
            variables: {
              input: {
                StockThresholdUID: selectedRowForAlarm.uid,
                thresholdType: "MAX",
                emailFlag: alarmSettings.max.email,
                smsFlag: alarmSettings.max.sms,
                notificationFlag: alarmSettings.max.notification,
                emailUserUids: alarmSettings.max.emailUserUids || [],
                smsUserUids: alarmSettings.max.smsUserUids || [],
                notificationUserUids: alarmSettings.max.notificationUserUids || [],
              },
            },
          });
        }

        toast.current.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Alarm settings saved successfully"),
          life: 3000,
        });
      } catch (error) {
        console.error("Error saving alarm settings:", error);
        toast.current.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Failed to save alarm settings"),
          life: 3000,
        });
      }
    }
    setAlarmDialogVisible(false);
    setSelectedRowForAlarm(null);
  };

  return (
    <div className="warehouse-container">
      <Card
        title={
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>{t("Stock Threshold Management")}</span>
            <Button
              icon="pi pi-check"
              className="p-button p-component p-button-icon-only p-button-rounded p-button-success"
              onClick={handleSave}
              title={t("Save")}
              loading={savingThreshold}
              disabled={!hasUnsavedRows}
            />
          </div>
        }
      >
        <div className="mb-3">
          <Button
            icon="pi pi-plus"
            className="p-button-rounded p-button-success"
            onClick={addNewRow}
            tooltip={t("Add Threshold")}
            tooltipOptions={{ position: "top" }}
            label={t("Add Threshold")}
            disabled={editingRows.size > 0}
          />
        </div>
        <div className="mb-3">
          <StockThresholdFilters
            baseData={baseThresholdData}
            setFilteredData={setThresholdData}
            warehouses={warehouses}
            materialTypeOptions={materialTypeOptions}
            setFirst={setFirst}
            setIsFilterActive={setIsFilterActive}
          />
        </div>

        <DataTable
          value={thresholdData}
          paginator
          rows={rows}
          first={first}
          onPage={(e) => {
            setFirst(e.first);
            setRows(e.rows);
          }}
          rowsPerPageOptions={[10, 25, 50, 100]}
          emptyMessage={t("No data available")}
        >
          <Column
            field="alarm"
            header={t("Alarm")}
            body={alarmSwitchTemplate}
            style={{ width: "100px", textAlign: "center" }}
          />
          <Column field="warehouse" header={t("Warehouse")} body={warehouseTemplate} style={{ minWidth: "250px" }} />
          <Column
            field="materialType"
            header={t("Material Type")}
            body={materialTypeTemplate}
            style={{ minWidth: "200px" }}
          />
          <Column field="material" header={t("Material")} body={materialTemplate} style={{ minWidth: "250px" }} />
          <Column
            field="min"
            header={t("Min")}
            body={(rowData) => numericInputTemplate(rowData, "min")}
            style={{ minWidth: "120px" }}
          />
          <Column
            field="max"
            header={t("Max")}
            body={(rowData) => numericInputTemplate(rowData, "max")}
            style={{ minWidth: "120px" }}
          />
          <Column
            field="critic"
            header={t("Critic")}
            body={(rowData) => numericInputTemplate(rowData, "critic")}
            style={{ minWidth: "120px" }}
          />
          <Column body={actionTemplate} style={{ width: "120px" }} />
        </DataTable>

        <SignumGeneralDialog
          title={t("Alarm Settings")}
          show={alarmDialogVisible}
          setShow={setAlarmDialogVisible}
          dialogStyle={{ width: "60vw" }}
          onHide={() => {
            setAlarmDialogVisible(false);
            setSelectedRowForAlarm(null);
          }}
          handleSubmit={handleAlarmDialogSave}
        >
          {selectedRowForAlarm && (
            <AlarmSettingsContent
              selectedRowForAlarm={selectedRowForAlarm}
              setSelectedRowForAlarm={setSelectedRowForAlarm}
              alarmSettings={alarmSettings}
              setAlarmSettings={setAlarmSettings}
              availableUsers={availableUsers}
              usersLoading={usersLoading}
            />
          )}
        </SignumGeneralDialog>

        <SignumDeleteDialog
          delDia={delDia}
          setDelDia={setDelDia}
          handleDeleteItem={handleDeleteThreshold}
          itemName={selectedThresholdToDelete?.warehouse?.name + " / " + selectedThresholdToDelete?.material?.name}
          loading={deletingThreshold}
        />

        <SignumConfirmDialog
          showConfirm={confirmAlarm}
          setShowConfirm={setConfirmAlarm}
          message={t("Are you sure you want to change the alarm status?")}
          header={t("Confirm Alarm Change")}
          confirmAccept={handleConfirmAlarmChange}
          loading={deletingThreshold}
        />
      </Card>
    </div>
  );
}
