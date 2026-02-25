import { SignumGeneralDialog } from "@/components/SignumComponents";
import { yupResolver } from "@hookform/resolvers/yup";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { useState, FC, useEffect, useRef } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { TreeTable } from "primereact/treetable";
import { Calendar } from "primereact/calendar";
import { InputTextarea } from "primereact/inputtextarea";
import { useGetUsersWithoutWorkspacesByIdLazyQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { SortDirection } from "@/graphql/types/user.generalTypes.d";
import { useCompaniesQuery } from "@/graphql/queries/site/company.queries.general.hooks";
import { useGetComponentsByKeysLazyQuery } from "@/graphql/queries/asset/components.queries.general.hooks";
import { useAssetSparesLazyQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import { useResourcesLazyQuery } from "@/graphql/queries/asset/resource.queries.general.hooks";
import { useWarehousesQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";
import { useAppSelector } from "@/app/hook";
import { useWarehouseOperationMutation } from "@/graphql/mutations/warehouse/warehouseOperation.mutation.hooks";
import useToast from "@/hooks/useToast";
import { useFeatureFlag } from "@signumtte/feature-flag-react-sdk";
import CustomTaskLocation from "../../WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";
import "../styles/warehouse.scss";
import env from "@env";
import axios from "axios";
import { FileUpload } from "primereact/fileupload";

export interface IWarehouseFallInStockForm {
  show: boolean;
  handleFormClose: () => void;
  warehouseUid?: string;
  onSuccess?: () => void;
}

interface FormData {
  reason: string;
  documentNo?: string;
  description?: string;
  tag?: string[];
  transactionDate?: Date;
  deliveringPerson?: string;
  supplier?: string;
  scrapReason?: string;
  materialType?: string;
  location?: string;
}

export const WarehouseFallInStockForm: FC<IWarehouseFallInStockForm> = ({
  handleFormClose,
  warehouseUid,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const language = useAppSelector((state) => state.language.language);
  const [rowCount, setRowCount] = useState<number>(1);
  const [materialData, setMaterialData] = useState<any[]>([{ id: 1 }]);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [availableMaterials, setAvailableMaterials] = useState<{ [key: number]: any[] }>({});
  const [materialsLoading, setMaterialsLoading] = useState(false);
  const [selectedNodeKeys, setSelectedNodeKeys] = useState<{ [key: number]: any }>({});
  const [expandedKeys, setExpandedKeys] = useState<{ [key: number]: any }>({});
  const [materialDialogOpen, setMaterialDialogOpen] = useState<number | null>(null);
  const [tempSelection, setTempSelection] = useState<any>({});
  const [tempExpanded, setTempExpanded] = useState<any>({});
  const [materialValidationError, setMaterialValidationError] = useState<string>("");
  const [selectedSpace, setSelectedSpace] = useState<any>({});

  const [fetchUsers] = useGetUsersWithoutWorkspacesByIdLazyQuery();
  const [fetchComponents] = useGetComponentsByKeysLazyQuery();
  const [fetchSpares] = useAssetSparesLazyQuery();
  const [fetchResources] = useResourcesLazyQuery();
  const negativeAmount = useFeatureFlag("warehouse_negative_amount");

  const [warehouseOperationMutation, { data, loading: operationLoading, error }] = useWarehouseOperationMutation();
  const { toast } = useToast();
  const sessionUserId = useAppSelector((state) => state.auth.auth.id);

  const token = useAppSelector((state) => state.auth.auth.token);
  const [selectedFiles, setSelectedFiles] = useState<any[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const refUpload = useRef<any>(null);

  const validationSchemaLocal = yup?.object().shape({
    reason: yup.string().required(t("Transaction Type") + " " + t("is required")),
    documentNo: yup.string().required(t("Document Number") + " " + t("is required")),
    description: yup.string(),
    tag: yup.array(),
    deliveringPerson: yup.string().when("reason", {
      is: (val: string) => val === "assignment",
      then: (schema) => schema.required(t("Delivering Person") + " " + t("is required")),
      otherwise: (schema) => schema.notRequired(),
    }),
    supplier: yup.string().when("reason", {
      is: (val: string) => val === "return_to_supplier",
      then: (schema) => schema.required(t("Supplier") + " " + t("is required")),
      otherwise: (schema) => schema.notRequired(),
    }),
    location: yup.string().when("reason", {
      is: (val: string) => val === "LocationSetup",
      then: (schema) => schema.required(t("Location") + " " + t("is required")),
      otherwise: (schema) => schema.notRequired(),
    }),
    // scrapReason: yup.string().when("reason", {
    //   is: (val: string) => val === "scrap",
    //   then: (schema) => schema.required(t("Scrap Reason") + " " + t("is required")),
    //   otherwise: (schema) => schema.notRequired(),
    // }),
  });

  const loadAvailableUsers = async () => {
    try {
      setUsersLoading(true);
      const result = await fetchUsers({
        variables: {
          where: { isDeleted: false },
          parentOfUsersWhere2: { isDeleted: false },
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

  const { data: warehouseData, loading: warehouseLoading } = useWarehousesQuery({
    variables: {
      where: {
        isDeleted: false,
        uid: warehouseUid,
      },
      warehousesConnectionWhere2: {
        isDeleted: false,
      },
    },
  });

  const loadMaterials = async (materialType: string, rowId: number) => {
    try {
      const selectedVariants = getAlreadySelectedVariantKeys();

      setMaterialsLoading(true);
      let materials: any[] = [];

      const warehouse = warehouseData?.warehouses?.[0];
      if (!warehouse || !warehouse.Assets) {
        setAvailableMaterials((prev) => ({
          ...prev,
          [rowId]: [],
        }));
        return;
      }

      const warehouseAssets = warehouse.Assets.filter((a: any) => a.type === materialType);
      const referenceKeys = [...new Set(warehouseAssets.map((a: any) => a.referenceId))];

      if (referenceKeys.length === 0) {
        setAvailableMaterials((prev) => ({
          ...prev,
          [rowId]: [],
        }));
        return;
      }

      if (materialType === "component") {
        const result = await fetchComponents({
          variables: {
            where: {
              key_IN: referenceKeys,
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
              key_IN: referenceKeys,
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
              key_IN: referenceKeys,
              isDeleted: false,
            },
            measurementUnitByMeasurementUnitsWhere2: {
              language: language,
            },
          },
        });
        materials = result?.data?.resources || [];
      }

      const treeData = materials.map((material: any) => {
        const materialAssets = warehouseAssets.filter((a: any) => a.referenceId === material.key);

        const children = materialAssets.map((asset: any, index: number) => ({
          key: `${material.key}_${index}`,
          data: {
            ...material,
            materialKey: material.key,
            variantId: `${material.key}_${index}`,
            warehouseAmount: asset.amount || 0,
            LOT: asset.LOT || "-",
            serialNumber: asset.serialNumber || "-",
            expireDate: asset.expireDate,
            isVariant: true,
            disabled: selectedVariants.includes(`${material.key}_${index}`),
          },
        }));

        const totalAmount = materialAssets.reduce((sum: number, asset: any) => sum + (asset.amount || 0), 0);

        return {
          key: material.key,
          data: {
            ...material,
            materialKey: material.key,
            warehouseAmount: totalAmount,
            variantCount: materialAssets.length,
            isParent: true,
          },
          children: children,
        };
      });

      setAvailableMaterials((prev) => ({
        ...prev,
        [rowId]: treeData,
      }));
    } catch (error) {
      console.error("Error loading materials:", error);
    } finally {
      setMaterialsLoading(false);
    }
  };

  const { data: companiesData, loading: companiesLoading } = useCompaniesQuery({
    variables: {
      where: {
        isDeleted: false,
      },
    },
  });

  const form = useForm();

  const reasonOptions = [
    { name: t("Assignment"), value: "assignment" },
    { name: t("Return to Supplier"), value: "return_to_supplier" },
    { name: t("Scrap"), value: "scrap" },
    { name: t("Location Setup"), value: "LocationSetup" },
  ];

  const materialTypeOptions = [
    { name: t("Resource"), value: "resource" },
    { name: t("Component"), value: "component" },
    { name: t("Spare"), value: "spare" },
  ];

  const {
    handleSubmit,
    control,
    register,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: yupResolver(validationSchemaLocal),
    defaultValues: {
      reason: "assignment",
      documentNo: "",
      description: "",
      tag: [],
      transactionDate: new Date(),
      deliveringPerson: "",
      supplier: "",
      scrapReason: "",
      materialType: "",
      location: "",
    },
  });

  const reasonValue = useWatch({ control, name: "reason" });

  const handleFormSubmit = async (data: any) => {
    if (operationLoading) {
      return;
    }
    let uploaded: any[] = [];
    if (selectedFiles.length > 0) {
      uploaded = await uploadFiles(selectedFiles);
    }

    if (!negativeAmount) {
      const invalidItems = materialData.filter(
        (item: any) =>
          item.materialType &&
          item.material &&
          item.amount &&
          parseFloat(item.amount) > parseFloat(item.warehouseAmount || 0),
      );

      if (invalidItems.length > 0) {
        toast.current.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Exit amount cannot exceed warehouse amount"),
          life: 3000,
        });
        return;
      }
    }

    if (!materialData.some((item: any) => item.materialType && item.material && item.amount)) {
      setMaterialValidationError(t("Please add at least one material"));
      return;
    } else {
      setMaterialValidationError("");
    }

    // Validate amount fields: required, positive integer, max 10 digits
    for (const item of materialData) {
      if (item.materialType && item.material && item.amount !== null && item.amount !== undefined) {
        const amountStr = String(item.amount).trim();
        if (!amountStr) {
          setMaterialValidationError(t("Amount is required"));
          return;
        }
        const num = Number(amountStr);
        if (!Number.isInteger(num) || num <= 0) {
          setMaterialValidationError(t("Amount must be a positive integer"));
          return;
        }
        if (amountStr.length > 10 || num > 9999999999) {
          setMaterialValidationError(t("Amount must be maximum 10 digits"));
          return;
        }
      }
    }

    const assets = materialData
      .filter((item: any) => item.materialType && item.material && item.amount && item.selectedVariant)
      .map((item: any) => ({
        assetKey: item.material,
        assetType: item.materialType,
        quantity: parseInt(item.amount, 10),
        LOT: item.LOT || "",
        serialNumber: item.serialNumber || "",
        expireDate: item.expireDate || "2025-12-23T21:00:00",
      }));

    const input: any = {
      operationType: "OUT",
      warehouseUid: warehouseUid,
      documentNo: data.documentNo,
      deliveryReason: data.reason,
      operationDate: data.transactionDate?.toISOString().slice(0, -1),
      assets: assets,
      description: data.description,
      delivererReferenceId: sessionUserId,
      documents: uploaded,
    };

    if (data.reason === "assignment") {
      input.deliveredByReferenceId = data.deliveringPerson;
    } else if (data.reason === "return_to_supplier") {
      input.supplierCompanyUID = data.supplier;
    } else if (data.reason === "scrap") {
      input.scrapReason = data.scrapReason;
    } else if (data.reason === "LocationSetup") {
      input.spaceKey = data.location;
    }

    warehouseOperationMutation({
      variables: {
        input: input,
      },
    })
      .then((result) => {
        if (result?.data?.warehouseOperation?.success || result?.data?.warehouseOperation?.statusCode === 200) {
          if (onSuccess) {
            onSuccess();
          }
          reset();
          handleFormClose();

          toast.current.show({
            severity: "success",
            summary: t("Success"),
            detail: t("Warehouse operation successful"),
            life: 3000,
          });
        } else {
          toast.current.show({
            severity: "error",
            summary: t("Error"),
            detail: t("Warehouse operation failed"),
            life: 3000,
          });
        }
      })
      .catch((error) => {
        toast.current.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  const handleInputChange = (rowDataIndex: any, newValue: any, label?: string) => {
    const updatedRowData = [...materialData];
    if (label === "amount") {
      // sanitize amount: allow only digits, strip leading zeros, max 10 digits
      const raw = String(newValue || "");
      let sanitized = raw.replace(/\D/g, "");
      sanitized = sanitized.replace(/^0+/, "");
      if (sanitized.length > 10) sanitized = sanitized.slice(0, 10);
      updatedRowData[rowDataIndex].amount = sanitized;
    } else if (label === "unit") {
      updatedRowData[rowDataIndex].unit = newValue;
    } else if (label === "warehouseAmount") {
      updatedRowData[rowDataIndex].warehouseAmount = newValue;
    } else if (label === "materialType") {
      updatedRowData[rowDataIndex].materialType = newValue;
      updatedRowData[rowDataIndex].material = null;
      updatedRowData[rowDataIndex].materialName = null;
      updatedRowData[rowDataIndex].selectedVariant = null;
      updatedRowData[rowDataIndex].amount = null;
      updatedRowData[rowDataIndex].unit = null;
      updatedRowData[rowDataIndex].warehouseAmount = null;
      updatedRowData[rowDataIndex].LOT = null;
      updatedRowData[rowDataIndex].serialNumber = null;
      updatedRowData[rowDataIndex].expireDate = null;
      setSelectedNodeKeys((prev) => ({
        ...prev,
        [updatedRowData[rowDataIndex].id]: {},
      }));
      if (newValue) {
        loadMaterials(newValue, updatedRowData[rowDataIndex].id);
      }
    }
    setMaterialData(updatedRowData);
  };

  const getAlreadySelectedVariantKeys = () => {
    return materialData.map((row: any) => row.selectedVariant).filter(Boolean);
  };
  const handleTreeSelection = (rowId: number, selection: any) => {
    let selectedKey: string | null = null;
    if (typeof selection === "string") {
      selectedKey = selection;
    } else if (typeof selection === "object" && selection !== null) {
      const keys = Object.keys(selection);
      selectedKey = keys.length > 0 ? keys[0] : null;
    }

    if (selectedKey) {
      const materials = availableMaterials[rowId] || [];
      const isParentSelected = materials.some((m: any) => m.key === selectedKey);

      if (isParentSelected) {
        return;
      }
    }
    if (!selectedKey) return;

    const materials = availableMaterials[rowId] || [];

    for (const material of materials) {
      const variant = material.children?.find((c: any) => c.key === selectedKey);
      if (variant?.data?.disabled) {
        return;
      }
    }

    setTempSelection(selection);
  };

  const openMaterialDialog = (rowId: number) => {
    const row = materialData.find((r) => r.id === rowId);

    if (row?.materialType) {
      loadMaterials(row.materialType, rowId);
    }

    setMaterialDialogOpen(rowId);
    setTempSelection(selectedNodeKeys[rowId] || {});
    setTempExpanded(expandedKeys[rowId] || {});
  };

  const closeMaterialDialog = () => {
    setMaterialDialogOpen(null);
    setTempSelection({});
    setTempExpanded({});
  };

  const confirmMaterialSelection = () => {
    if (materialDialogOpen === null) return;

    const rowId = materialDialogOpen;
    const selection = tempSelection;

    console.log("Confirming selection for row:", rowId);
    console.log("Temp selection:", selection);

    setSelectedNodeKeys((prev) => ({
      ...prev,
      [rowId]: selection,
    }));

    setExpandedKeys((prev) => ({
      ...prev,
      [rowId]: tempExpanded,
    }));

    let selectedKey: string | null = null;

    if (typeof selection === "string") {
      selectedKey = selection;
    } else if (typeof selection === "object" && selection !== null) {
      const keys = Object.keys(selection);
      selectedKey = keys.length > 0 ? keys[0] : null;
    }

    console.log("Selected key after parsing:", selectedKey);

    if (!selectedKey) {
      console.log("No selection key found");
      closeMaterialDialog();
      return;
    }

    console.log("Selected key:", selectedKey);

    const rowDataIndex = materialData.findIndex((row: any) => row.id === rowId);
    if (rowDataIndex === -1) {
      console.log("Row not found");
      closeMaterialDialog();
      return;
    }

    const updatedRowData = [...materialData];
    const materials = availableMaterials[rowId] || [];

    console.log("Materials available:", materials);

    let selectedNode: any = null;
    let isVariant = false;

    for (const materialNode of materials) {
      if (materialNode.key === selectedKey) {
        selectedNode = materialNode;
        console.log("Found parent node:", selectedNode);
        break;
      }
      if (materialNode.children) {
        const variantNode = materialNode.children.find((c: any) => c.key === selectedKey);
        if (variantNode) {
          selectedNode = variantNode;
          isVariant = true;
          console.log("Found variant node:", selectedNode);
          break;
        }
      }
    }

    if (!selectedNode) {
      console.log("Selected node not found");
      closeMaterialDialog();
      return;
    }

    const nodeData = selectedNode.data;
    console.log("Node data:", nodeData);
    console.log("Is variant:", isVariant);

    if (isVariant) {
      updatedRowData[rowDataIndex].material = nodeData.materialKey;
      updatedRowData[rowDataIndex].materialName = nodeData.name;
      updatedRowData[rowDataIndex].selectedVariant = selectedNode.key;
      updatedRowData[rowDataIndex].warehouseAmount = nodeData.warehouseAmount || 0;
      updatedRowData[rowDataIndex].LOT = nodeData.LOT || "-";
      updatedRowData[rowDataIndex].serialNumber = nodeData.serialNumber || "-";
      updatedRowData[rowDataIndex].expireDate = nodeData.expireDate;

      let unit = "-";
      if (nodeData.ComponentType && nodeData.ComponentType.length > 0) {
        const componentType = nodeData.ComponentType[0];
        if (
          componentType.measurementUnitByMeasurementUnits &&
          componentType.measurementUnitByMeasurementUnits.length > 0
        ) {
          unit = componentType.measurementUnitByMeasurementUnits[0].name;
        }
      } else if (nodeData.assetType && nodeData.assetType.length > 0) {
        const assetType = nodeData.assetType[0];
        if (assetType.measurementUnitByMeasurementUnits && assetType.measurementUnitByMeasurementUnits.length > 0) {
          unit = assetType.measurementUnitByMeasurementUnits[0].name;
        }
      } else if (nodeData.measurementUnitByMeasurementUnits && nodeData.measurementUnitByMeasurementUnits.length > 0) {
        unit = nodeData.measurementUnitByMeasurementUnits[0].name;
      }

      updatedRowData[rowDataIndex].unit = unit;

      console.log("Updated row data (variant):", updatedRowData[rowDataIndex]);
    } else {
      updatedRowData[rowDataIndex].material = nodeData.materialKey;
      updatedRowData[rowDataIndex].materialName = nodeData.name;
      updatedRowData[rowDataIndex].selectedVariant = null;
      updatedRowData[rowDataIndex].warehouseAmount = nodeData.warehouseAmount || 0;

      console.log("Updated row data (parent):", updatedRowData[rowDataIndex]);
    }

    console.log("Setting material data:", updatedRowData);
    setMaterialData(updatedRowData);
    closeMaterialDialog();
  };

  const onSelect = async (event: any) => {
    setSelectedFiles(event.files);
  };
  const uploadFiles = async (selectedFiles: any) => {
    const allUploaded: any[] = [];

    for (const file of selectedFiles) {
      const url = env.VITE_API_MINIO + "file-upload/many";
      const formData = new FormData();
      formData.append("files", file);
      formData.append("realmName", "ifm");
      const config = {
        headers: {
          "content-type": "multipart/form-data",
          Authorization: "Bearer " + token,
        },
      };
      await axios
        .post(url, formData, config)
        .then((response: any) => {
          allUploaded.push({
            documentUrl: response.data.uploadedFiles[0].url,
            documentName: response.data.uploadedFiles[0].name,
          });
        })
        .catch((err: any) => {
          console.log("File upload error:", err);
          throw err;
        });
    }
    return allUploaded;
  };

  const numberBoxTemplate = (rowData: any, label: string, disabled: boolean = false) => {
    const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);
    const value = rowData?.[label];
    const isAmountField = label === "amount";
    const warehouseAmount = parseFloat(rowData?.warehouseAmount || 0);
    const currentAmount = parseFloat(value || 0);
    const isInvalid = !negativeAmount && isAmountField && currentAmount > warehouseAmount && warehouseAmount > 0;

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => {
          return (
            <div className="w-full">
              <InputText
                id={field.name}
                value={value || ""}
                onChange={(e: any) => {
                  const raw = String(e?.target?.value || "");
                  let sanitized = raw.replace(/\D/g, "");
                  sanitized = sanitized.replace(/^0+/, "");
                  if (sanitized.length > 10) sanitized = sanitized.slice(0, 10);
                  handleInputChange(rowDataIndex, sanitized, label);
                  field.onChange(sanitized);
                }}
                type="number"
                className={`w-full ${isInvalid ? "p-invalid" : ""}`}
                keyfilter="num"
                min={1}
                max={9999999999}
                inputMode="numeric"
                disabled={disabled}
              />
              {isInvalid && (
                <small className="p-error">
                  {t("Maximum amount")} {warehouseAmount}
                </small>
              )}
            </div>
          );
        }}
      />
    );
  };

  const materialSelectionButtonTemplate = (rowData: any) => {
    const rowId = rowData?.id;
    const hasSelection = rowData?.materialName;

    let selectionText = t("Select Material");
    if (hasSelection) {
      selectionText = rowData.materialName;
      if (rowData.LOT && rowData.LOT !== "-") {
        selectionText += ` | LOT: ${rowData.LOT}`;
      }
      if (rowData.serialNumber && rowData.serialNumber !== "-") {
        selectionText += ` | Serial Number: ${rowData.serialNumber}`;
      }

      if (rowData.expireDate) {
        const expireDateStr = new Date(rowData.expireDate).toLocaleDateString();
        selectionText += ` | ${t("Expire Date")}: ${expireDateStr}`;
      }
    }

    if (!rowData?.materialType) {
      return (
        <div className="p-2 text-color-secondary" style={{ fontStyle: "italic" }}>
          {t("Please select material type first")}
        </div>
      );
    }

    return (
      <Button
        type="button"
        label={selectionText}
        icon={hasSelection ? "pi pi-check-circle" : "pi pi-search"}
        className={hasSelection ? "p-button-text" : "p-button-text p-button-secondary"}
        onClick={() => openMaterialDialog(rowId)}
        disabled={!rowData?.materialType}
        style={{ width: "100%", justifyContent: "flex-start", backgroundColor: "#f8f9fa", border: "1px solid #e9ecef" }}
      />
    );
  };

  const renderMaterialDialog = () => {
    if (materialDialogOpen === null) return null;

    const rowId = materialDialogOpen;
    const materials = availableMaterials[rowId] || [];

    return (
      <SignumGeneralDialog
        title={t("Select Material")}
        show={true}
        handleFormClose={closeMaterialDialog}
        dialogStyle={{ width: "70vw" }}
        handleSubmit={confirmMaterialSelection}
        submitButtonLoading={false}
      >
        {materialsLoading ? (
          <div className="p-5 text-center">
            <i className="pi pi-spin pi-spinner" style={{ fontSize: "3rem" }}></i>
            <p className="mt-3">{t("Loading materials...")}</p>
          </div>
        ) : materials.length === 0 ? (
          <div className="p-5 text-center text-color-secondary">
            <i className="pi pi-inbox" style={{ fontSize: "3rem" }}></i>
            <p className="mt-3">{t("No materials available")}</p>
          </div>
        ) : (
          <div className="mt-3">
            <TreeTable
              value={materials}
              selectionMode="single"
              selectionKeys={tempSelection}
              onSelectionChange={(e) => handleTreeSelection(rowId, e.value)}
              expandedKeys={tempExpanded}
              onToggle={(e) => setTempExpanded(e.value)}
              className="w-full material-tree-table"
              rowClassName={(node) => ({
                "p-disabled opacity-50": node.data?.disabled === true,
                "parent-node-row": node.data?.isParent === true,
              })}
            >
              <Column field="name" header={t("Material Name")} expander body={(node: any) => node.data.name}></Column>
              <Column
                field="LOT"
                header={t("LOT")}
                body={(node: any) => {
                  if (node.data.isVariant) {
                    return node.data.LOT || "-";
                  }
                  return <span className="text-color-secondary"></span>;
                }}
              ></Column>
              <Column field="serialNumber" header={t("Serial Number")}></Column>
              <Column
                field="expireDate"
                header={t("Expire Date")}
                body={(node: any) => {
                  if (node.data.isVariant && node.data.expireDate) {
                    return new Date(node.data.expireDate).toLocaleDateString();
                  }
                  if (node.data.isVariant) {
                    return "-";
                  }
                  return <span className="text-color-secondary"></span>;
                }}
              ></Column>
              <Column
                field="warehouseAmount"
                header={t("Amount")}
                body={(node: any) => node.data.warehouseAmount || 0}
              ></Column>
            </TreeTable>
          </div>
        )}
      </SignumGeneralDialog>
    );
  };

  const cancelTemplate = (rowData: any) => {
    return (
      <div className="flex justify-content-center">
        <Button
          type="button"
          icon="pi pi-trash"
          className="p-button-rounded p-button-danger p-button-text"
          onClick={(e: any) => {
            setMaterialData(materialData.filter((row: any) => row.id !== rowData.id));
            e.preventDefault();
          }}
          disabled={materialData.length === 1}
        />
      </div>
    );
  };

  const columns = () => {
    return [
      <Column
        key="materialType"
        header={t("Material Type")}
        body={(rowData: any) => {
          const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);
          const value = rowData?.materialType;
          return (
            <Controller
              name={`materialType_${rowData.id}`}
              control={form.control}
              render={({ field }) => (
                <Dropdown
                  value={value}
                  onChange={(e) => {
                    field.onChange(e.value);
                    handleInputChange(rowDataIndex, e.value, "materialType");
                  }}
                  options={materialTypeOptions}
                  optionLabel="name"
                  optionValue="value"
                  placeholder={t("Select")}
                  className="w-full"
                />
              )}
            />
          );
        }}
        style={{ minWidth: "150px" }}
      />,
      <Column
        key="materialTree"
        header={t("Material Selection")}
        body={(rowData: any) => materialSelectionButtonTemplate(rowData)}
        style={{ minWidth: "300px" }}
      />,
      <Column
        key="warehouseAmount"
        header={t("Amount")}
        body={(rowData: any) => <span className="p-2">{rowData?.warehouseAmount || 0}</span>}
        style={{ minWidth: "120px" }}
      />,
      <Column
        key="unit"
        header={t("Unit")}
        body={(rowData: any) => <span className="p-2">{rowData?.unit || "-"}</span>}
        style={{ minWidth: "120px" }}
      />,
      <Column
        key="amount"
        header={t("Exit Amount")}
        body={(rowData: any) => numberBoxTemplate(rowData, "amount")}
        style={{ minWidth: "120px" }}
      />,
      <Column key="cancel" header="" body={(rowData: any) => cancelTemplate(rowData)} style={{ width: "80px" }} />,
    ];
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <SignumGeneralDialog
        title={t("Product exit from warehouse")}
        show={true}
        handleFormClose={handleFormClose}
        dialogStyle={{ width: "90vw" }}
        handleSubmit={handleSubmit(handleFormSubmit)}
        submitButtonLoading={operationLoading}
      >
        <div className="formgrid grid">
          <div className="field col-12 md:col-3">
            <span className="required font-bold">{t("Transaction Type")}</span>
            <Controller
              name="reason"
              control={control}
              render={({ field }) => (
                <Dropdown
                  {...field}
                  options={reasonOptions}
                  optionLabel="name"
                  optionValue="value"
                  placeholder={t("Select")}
                  style={{ width: "100%" }}
                  emptyMessage={t("No Data Found")}
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.reason?.message}</p>
          </div>

          {reasonValue === "assignment" && (
            <div className="field col-12 md:col-3">
              <span className="font-bold required">{t("Delivering Person")}</span>
              <Controller
                name="deliveringPerson"
                control={control}
                render={({ field }) => (
                  <Dropdown
                    {...field}
                    options={availableUsers.map((user) => ({
                      label: `${user.firstName} ${user.lastName}`,
                      value: user.referenceId,
                    }))}
                    optionLabel="label"
                    optionValue="value"
                    placeholder={t("Select Person")}
                    style={{ width: "100%" }}
                    emptyMessage={t("No Data Found")}
                    filter
                    disabled={usersLoading}
                  />
                )}
              />
              <p style={{ color: "red" }}>{errors.deliveringPerson?.message}</p>
            </div>
          )}

          {reasonValue === "return_to_supplier" && (
            <div className="field col-12 md:col-3">
              <span className="font-bold required">{t("Supplier")}</span>
              <InputText
                {...register("supplier")}
                autoComplete="off"
                style={{ width: "100%" }}
                placeholder={t("Enter supplier")}
              />
              <p style={{ color: "red" }}>{errors.supplier?.message}</p>
            </div>

            // <--------FİRMA MODÜLÜ GELİNCE BU SEÇİM AÇILACAK FİRMALARA BAĞLANACA ----->
            // <div className="field col-12 md:col-3">
            //   <span className="font-bold required">{t("Supplier")}</span>
            //   <Controller
            //     name="supplier"
            //     control={control}
            //     render={({ field }) => (
            //       <Dropdown
            //         {...field}
            //         options={(companiesData?.companies || []).map((company) => ({
            //           label: company.commercialTitle,
            //           value: company.uid,
            //         }))}
            //         optionLabel="label"
            //         optionValue="value"
            //         placeholder={t("Select supplier")}
            //         style={{ width: "100%" }}
            //         emptyMessage={t("No Data Found")}
            //         filter
            //         disabled={companiesLoading}
            //       />
            //     )}
            //   />
            //   <p style={{ color: "red" }}>{errors.supplier?.message}</p>
            // </div>
          )}

          {reasonValue === "scrap" && (
            <div className="field col-12 md:col-3">
              <span className="font-bold required">{t("Scrap Reason")}</span>
              <InputText
                {...register("scrapReason")}
                autoComplete="off"
                style={{ width: "100%" }}
                placeholder={t("Enter scrap reason")}
              />
              <p style={{ color: "red" }}>{errors.scrapReason?.message}</p>
            </div>
          )}

          {reasonValue === "LocationSetup" && (
            <div className="field col-12 md:col-3">
              <CustomTaskLocation
                fieldLabel={t("Location")}
                name="location"
                control={control}
                errors={errors}
                data={selectedSpace}
                setSelectedSpace={setSelectedSpace}
                required="required"
                onlySpace={true}
                warehouseOperationLabel={true}
              />
            </div>
          )}

          <div className="field col-12 md:col-3">
            <span className="font-bold">{t("Document Number")}</span>
            <InputText
              {...register("documentNo")}
              autoComplete="off"
              style={{ width: "100%" }}
              placeholder={t("Document Number")}
            />
            <p style={{ color: "red" }}>{errors.documentNo?.message}</p>
          </div>

          <div className="field col-12 md:col-3">
            <span className="font-bold required">{t("Transaction Date")}</span>
            <Controller
              name="transactionDate"
              control={control}
              render={({ field }) => (
                <Calendar
                  value={field.value}
                  onChange={(e) => field.onChange(e.value)}
                  dateFormat="dd/mm/yy"
                  showIcon
                  style={{ width: "100%" }}
                  placeholder={t("Select Date")}
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.transactionDate?.message}</p>
          </div>

          <div className="field col-12 md:col-12">
            <span className="font-bold">{t("Description")}</span>
            <InputTextarea
              {...register("description")}
              autoComplete="off"
              style={{ width: "100%" }}
              placeholder={t("Description")}
            />
            <p style={{ color: "red" }}>{errors.description?.message}</p>
          </div>
          <div className="field col-12 md:col-12">
            <h6 style={{ marginBottom: "0.5em" }}></h6>

            <FileUpload
              ref={refUpload}
              maxFileSize={10000000}
              customUpload={false}
              onSelect={onSelect}
              auto={false}
              multiple={true}
              accept="*"
              emptyTemplate={<p className="m-0 text-center"> </p>}
              invalidFileSizeMessageSummary={""}
              // itemTemplate={itemTemplate}
              invalidFileSizeMessageDetail={t("Maximum upload size is 10 MB.")}
              chooseLabel={t("Select File")}
              uploadOptions={{ style: { display: "none" } }}
              cancelOptions={{ style: { display: "none" } }}
            />
          </div>
          {/* <div className="field col-12 md:col-3">
            <span className="font-bold">{t("Tag")}</span>
            <Controller
              name="tag"
              control={control}
              render={({ field }) => (
                <Chips
                  value={field.value}
                  onChange={(e) => field.onChange(e.value)}
                  className="w-full"
                  placeholder={t("Press Enter to add tag")}
                />
              )}
            />
            <p style={{ color: "red" }}>{errors.tag?.message}</p>
          </div> */}
        </div>

        <div>
          <div className="mt-4">
            {materialValidationError && <p style={{ color: "red" }}>{materialValidationError}</p>}

            <DataTable value={materialData} responsiveLayout="scroll" showGridlines>
              {columns()}
            </DataTable>
          </div>

          <div className="flex justify-content-start mt-3">
            <Button
              type="button"
              icon="pi pi-plus"
              label={t("Add Material")}
              className="p-button-success"
              onClick={(e: any) => {
                setRowCount(rowCount + 1);
                setMaterialData([...materialData, { id: rowCount + 1 }]);
                e.preventDefault();
              }}
            />
          </div>
        </div>
      </SignumGeneralDialog>
      {renderMaterialDialog()}
    </form>
  );
};
