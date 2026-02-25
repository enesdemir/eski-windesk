import { Controller, useForm, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { InputText } from "primereact/inputtext";
import { Calendar } from "primereact/calendar";
// import WarehouseItemTable from "../components/WarehouseItemTable";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import "../styles/warehouse.scss";
import { InputTextarea } from "primereact/inputtextarea";
import { useGetUsersWithoutWorkspacesByIdLazyQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { SortDirection } from "@/graphql/types/user.generalTypes.d";
import { useGetComponentsByKeysLazyQuery } from "@/graphql/queries/asset/components.queries.general.hooks";
import { useAssetSparesLazyQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import { useResourcesLazyQuery } from "@/graphql/queries/asset/resource.queries.general.hooks";
import { useAppSelector } from "@/app/hook";
import { useWarehouseOperationMutation } from "@/graphql/mutations/warehouse/warehouseOperation.mutation.hooks";
import useToast from "@/hooks/useToast";
import { useAssetsLazyQuery } from "@/graphql/queries/warehouse/warehouseUserAsset.queries.general.hooks";
import { useWarehousesQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";
import env from "@env";
import { Customers } from "@/Enums/Common/common.enum";
import axios from "axios";
import { FileUpload } from "primereact/fileupload";
type Props = {
  editableId: number | null;
  handleFormClose: () => void;
  loading: boolean;
  warehouseUid?: string;
  children?: React.ReactNode;
  onSuccess?: () => void;
};

interface FormData {
  materialCategoryType: string;
  tag: string[];
  deliveryNoteNumber: string;
  materialName: string;
  purchaseType: string;
  description: string;
  materialQuantity: string;
  docNo: string;
  reason: string;
  taskName: string;
  transactionDate?: Date;
  purchaseRequestFormNumber?: string;
  countingReceiptNumber?: string;
  deliveringPerson?: string;
  materialType?: string;
}

export default function WarehouseAddItemForm({
  children,
  editableId,
  handleFormClose,
  loading,
  warehouseUid,
  onSuccess,
}: Props) {
  const isEdit = editableId === undefined || editableId === null ? false : true;
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);
  const sessionUserId = useAppSelector((state) => state.auth.auth.id);

  const token = useAppSelector((state) => state.auth.auth.token);
  const [selectedFiles, setSelectedFiles] = useState<any[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const refUpload = useRef<any>(null);

  const [rowCount, setRowCount] = useState(1);
  const [materialData, setMaterialData] = useState<any>([
    {
      id: 1,
    },
  ]);
  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [availableMaterials, setAvailableMaterials] = useState<{ [key: number]: any[] }>({});
  const [materialsLoading, setMaterialsLoading] = useState(false);
  const [materialValidationError, setMaterialValidationError] = useState<string>("");
  const [materialFieldErrors, setMaterialFieldErrors] = useState<{
    [key: number]: { lotNumber?: string; serialNumber?: string; expireDate?: string; amount?: string };
  }>({});

  // Her satır için son yapılan malzeme isteğini takip ediyoruz.
  // Kullanıcı türü hızlıca değiştirdiğinde eski response'ları yok saymak için kullanacağız.
  const latestMaterialRequestRef = useRef<{ [rowId: number]: string }>({});

  const [fetchUsers] = useGetUsersWithoutWorkspacesByIdLazyQuery();
  const [fetchComponents] = useGetComponentsByKeysLazyQuery();
  const [fetchSpares] = useAssetSparesLazyQuery();
  const [fetchResources] = useResourcesLazyQuery();
  const [fetchAssets] = useAssetsLazyQuery();

  const customerCode = env.VITE_API_CUSTOMER_CODE as string | undefined;

  const validationSchemaLocal = yup.object().shape({
    reason: yup.string().required(t("Transaction Type") + " " + t("is required")),
    // deliveryNoteNumber: yup.string().required(t("Delivery Note Number") + " " + t("is required")),
    docNo: yup.string().required(t("Document Number") + " " + t("is required")),
    description: yup.string(),
    // transactionDate: yup.date().required(t("Transaction Date") + " " + t("is required")),
    // purchaseRequestFormNumber: yup.string().when("reason", {
    //   is: "purchase",
    //   then: (schema) => schema.required(t("Purchase Request Form Number") + " " + t("is required")),
    // }),
    // countingReceiptNumber: yup.string().when("reason", {
    //   is: "counting_error",
    //   then: (schema) => schema.required(t("Counting Receipt Number") + " " + t("is required")),
    // }),
    deliveringPerson: yup.string().when("reason", {
      is: "return_from_assignment",
      then: (schema) => schema.required(t("Person Delivering") + " " + t("is required")),
    }),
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

  const loadMaterials = async (materialType: string, rowId: number, selectedUserReferenceId?: string) => {
    try {
      setMaterialsLoading(true);

      // Bu çağrıya ait benzersiz bir anahtar üret ve satır için kaydet.
      const requestKey = `${rowId}-${materialType}-${selectedUserReferenceId ?? ""}-${Date.now()}`;
      latestMaterialRequestRef.current[rowId] = requestKey;

      let materials: any[] = [];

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

      if (reasonType === "return_from_assignment" && selectedUserReferenceId) {
        const result = await fetchAssets({
          variables: {
            where: {
              referenceId: selectedUserReferenceId,
            },
          },
        });

        const userAssets = result?.data?.virtualUsers?.[0]?.Assets || [];

        const userAssetAmountMap = new Map(userAssets.map((asset: any) => [asset.referenceId, asset.amount]));

        const userAssetReferenceIds = userAssets.map((asset: any) => asset.referenceId);
        materials = materials
          .filter((m: any) => userAssetReferenceIds.includes(m.key || m.id))
          .map((m: any) => ({
            ...m,
            userAssetAmount: userAssetAmountMap.get(m.key || m.id) || 0,
          }));
      } else {
        const warehouse = warehouseData?.warehouses?.[0];
        if (warehouse && warehouse.Assets) {
          const warehouseAssets = warehouse.Assets.filter((a: any) => a.type === materialType);
          const warehouseAmountMap = new Map(
            warehouseAssets.map((asset: any) => [
              asset.referenceId,
              warehouseAssets
                .filter((a: any) => a.referenceId === asset.referenceId)
                .reduce((sum: number, a: any) => sum + (a.amount || 0), 0),
            ]),
          );

          materials = materials.map((m: any) => ({
            ...m,
            userAssetAmount: warehouseAmountMap.get(m.key || m.id) || 0,
          }));
        }
      }

      // Eğer bu sırada kullanıcı aynı satır için farklı bir tür seçtiyse,
      // bu response artık geçersizdir; state'i güncellemiyoruz.
      if (latestMaterialRequestRef.current[rowId] !== requestKey) {
        return;
      }

      setAvailableMaterials((prev) => ({
        ...prev,
        [rowId]: materials,
      }));
    } catch (error) {
      console.error("Error loading materials:", error);
    } finally {
      setMaterialsLoading(false);
    }
  };

  const form = useForm();

  const [warehouseOperationMutation, { data, loading: operationLoading, error }] = useWarehouseOperationMutation({});

  const reasonTypes = [
    { name: t("Purchase"), value: "purchase" },
    { name: t("Counting Error"), value: "counting_error" },
    { name: t("Return from Assignment"), value: "return_from_assignment" },
  ];

  const materialTypeOptions = [
    { name: t("Resource"), value: "resource" },
    { name: t("Component"), value: "component" },
    { name: t("Spare"), value: "spare" },
  ];

  const onSubmit = async (data: any) => {
    let uploaded: any[] = [];
    if (selectedFiles.length > 0) {
      uploaded = await uploadFiles(selectedFiles);
    }

    if (!materialData.some((item: any) => item.materialType && item.material)) {
      setMaterialValidationError(t("Please add at least one material"));
      return;
    } else {
      setMaterialValidationError("");
    }

    const errors: {
      [key: number]: { lotNumber?: string; serialNumber?: string; expireDate?: string; amount?: string };
    } = {};
    let hasError = false;

    materialData.forEach((item: any) => {
      if (item.materialType && item.material) {
        const rowErrors: { lotNumber?: string; serialNumber?: string; expireDate?: string; amount?: string } = {};

        const isIfmCustomer = customerCode === Customers.IFM;

        // Sadece IFM projesinde: LOT No, Seri No, SKT zorunlu DEĞİL
        if (!isIfmCustomer) {
          if (!item.lotNumber || item.lotNumber.trim() === "") {
            rowErrors.lotNumber = t("LOT Number") + " " + t("is required");
            hasError = true;
          }

          if (!item.serialNumber || item.serialNumber.trim() === "") {
            rowErrors.serialNumber = t("Serial Number") + " " + t("is required");
            hasError = true;
          }

          if (!item.expireDate) {
            rowErrors.expireDate = t("Expire Date") + " " + t("is required");
            hasError = true;
          }
        }
        if (!item.amount || item.amount.toString().trim() === "") {
          rowErrors.amount = t("Amount") + " " + t("is required");
          hasError = true;
        } else {
          const num = Number(item.amount);
          // positive integer check
          if (!Number.isInteger(num) || num <= 0) {
            rowErrors.amount = t("Amount must be a positive integer");
            hasError = true;
          } else if (item.amount.toString().length > 10 || num > 9999999999) {
            rowErrors.amount = t("Amount must be maximum 10 digits");
            hasError = true;
          }
        }

        if (Object.keys(rowErrors).length > 0) {
          errors[item.id] = rowErrors;
        }
      }
    });

    console.log("Material field errors:", errors);
    setMaterialFieldErrors(errors);

    if (hasError) {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Please fill all required material fields"),
        life: 3000,
      });
      return;
    }

    try {
      const assets = materialData
        .filter((item: any) => item.materialType && item.material && item.amount)
        .map((item: any) => ({
          assetKey: item.material,
          assetType: item.materialType,
          quantity: parseInt(item.amount, 10),
          LOT: item.lotNumber || "",
          serialNumber: item.serialNumber || "",
          expireDate: item.expireDate ? new Date(item.expireDate).toISOString().slice(0, 19) : "",
        }));

      const input: any = {
        operationType: "IN",
        warehouseUid: warehouseUid,
        deliveryNoteNo: data.deliveryNoteNumber,
        documentNo: data.docNo,
        deliveryReason: data.reason,
        operationDate: new Date(data.transactionDate).toISOString().slice(0, 19),
        assets: assets,
        description: data.description,
        documents: uploaded,
      };

      if (data.reason === "purchase") {
        input.purchaseRequestNo = data.purchaseRequestFormNumber;
        input.delivererReferenceId = sessionUserId;
      } else if (data.reason === "counting_error") {
        input.inventoryCountSlipNo = data.countingReceiptNumber;
        input.delivererReferenceId = sessionUserId;
      } else if (data.reason === "return_from_assignment") {
        input.deliveredByReferenceId = data.deliveringPerson; // Malzemeyi teslim eden kullanıcı
        input.delivererReferenceId = sessionUserId; // İşlemi yapan depo sorumlusu
      } else {
        input.deliveredByReferenceId = sessionUserId; // Diğer durumlarda işlemi yapan
      }

      const result = await warehouseOperationMutation({
        variables: {
          input: input,
        },
      });

      if (result?.data?.warehouseOperation?.success) {
        toast.current.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Warehouse operation successful"),
          life: 3000,
        });

        if (onSuccess) {
          onSuccess();
        }

        reset();
        handleFormClose();
      } else {
        toast.current.show({
          severity: "error",
          summary: t("Error"),
          detail: t("Warehouse operation failed"),
          life: 3000,
        });
        console.error("Warehouse operation failed:", result?.data?.warehouseOperation?.message);
      }
    } catch (error) {
      toast.current.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Warehouse operation failed"),
        life: 3000,
      });
      console.error("Error submitting warehouse operation:", error);
    }
  };

  const handleInputChange = (rowDataIndex: any, newValue: any, label?: string) => {
    const updatedRowData = [...materialData];
    if (label === "amount") {
      let sanitized = newValue !== undefined && newValue !== null ? String(newValue) : "";
      sanitized = sanitized.replace(/\D/g, "");
      sanitized = sanitized.replace(/^0+/, "");
      if (sanitized.length > 10) sanitized = sanitized.slice(0, 10);
      updatedRowData[rowDataIndex].amount = sanitized;
    } else if (label === "warehouse") {
      updatedRowData[rowDataIndex].warehouse = newValue;
    } else if (label === "unit") {
      updatedRowData[rowDataIndex].unit = newValue;
    } else if (label === "totalAmount") {
      updatedRowData[rowDataIndex].totalAmount = newValue;
    } else if (label === "warehouseAmount") {
      updatedRowData[rowDataIndex].warehouseAmount = newValue;
    } else if (label === "lotNumber") {
      updatedRowData[rowDataIndex].lotNumber = newValue;
    } else if (label === "serialNumber") {
      updatedRowData[rowDataIndex].serialNumber = newValue;
    } else if (label === "expireDate") {
      updatedRowData[rowDataIndex].expireDate = newValue;
    } else if (label === "materialType") {
      updatedRowData[rowDataIndex].materialType = newValue;
      updatedRowData[rowDataIndex].material = null; // Reset material selection
      if (newValue) {
        loadMaterials(newValue, updatedRowData[rowDataIndex].id, deliveringPerson);
      }
    } else if (label === "material") {
      updatedRowData[rowDataIndex].material = newValue;

      const rowId = updatedRowData[rowDataIndex].id;
      const materials = availableMaterials[rowId] || [];
      const selectedMaterial = materials.find((m: any) => (m.key || m.id) === newValue);

      if (selectedMaterial) {
        let unit = "-";
        if (selectedMaterial.ComponentType && selectedMaterial.ComponentType.length > 0) {
          const componentType = selectedMaterial.ComponentType[0];
          if (
            componentType.measurementUnitByMeasurementUnits &&
            componentType.measurementUnitByMeasurementUnits.length > 0
          ) {
            unit = componentType.measurementUnitByMeasurementUnits[0].name;
          }
        } else if (selectedMaterial.assetType && selectedMaterial.assetType.length > 0) {
          const assetType = selectedMaterial.assetType[0];
          if (assetType.measurementUnitByMeasurementUnits && assetType.measurementUnitByMeasurementUnits.length > 0) {
            unit = assetType.measurementUnitByMeasurementUnits[0].name;
          }
        } else if (
          selectedMaterial.measurementUnitByMeasurementUnits &&
          selectedMaterial.measurementUnitByMeasurementUnits.length > 0
        ) {
          unit = selectedMaterial.measurementUnitByMeasurementUnits[0].name;
        }

        updatedRowData[rowDataIndex].unit = unit;

        if (selectedMaterial.userAssetAmount !== undefined) {
          updatedRowData[rowDataIndex].warehouseAmount = selectedMaterial.userAssetAmount.toString();
        } else {
          updatedRowData[rowDataIndex].warehouseAmount = "0";
        }
      }
    }
    setMaterialData(updatedRowData);
  };

  const numberBoxTemplate = (rowData: any, label: string, disabled: boolean = false) => {
    const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);
    const value = rowData?.[label];

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => {
          return (
            <InputText
              id={field.name}
              value={value || ""}
              onChange={(e: any) => {
                handleInputChange(rowDataIndex, e?.target?.value, label);
                field.onChange(e?.target?.value);
              }}
              type="number"
              className="w-full"
              keyfilter="num"
              disabled={disabled}
            />
          );
        }}
      />
    );
  };

  const dropdownTemplate = (rowData: any, label: string, disabled: boolean = false) => {
    const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);
    const value = rowData?.[label];
    const materials = availableMaterials[rowData?.id] || [];

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => (
          <Dropdown
            id={label}
            value={value}
            onChange={(e) => {
              field.onChange(e.value);
              handleInputChange(rowDataIndex, e?.target?.value, label);
            }}
            options={materials.map((m: any) => ({
              label: m.name || m.Name,
              value: m.key || m.id,
            }))}
            optionLabel="label"
            optionValue="value"
            placeholder={
              rowData?.materialType === "component" && materialsLoading ? t("Loading") : t("Select")
            }
            className="w-full"
            disabled={disabled || !rowData?.materialType || materialsLoading}
            filter
            emptyMessage={t("No Data Found")}
          />
        )}
      />
    );
  };

  const cancelTemplate = (rowData: any) => {
    return (
      <div className="flex justify-content-center">
        <Button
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
        key="material"
        header={t("Material")}
        body={(rowData: any) => dropdownTemplate(rowData, "material")}
        style={{ minWidth: "200px" }}
      />,
      <Column
        key="lotNumber"
        header={t("LOT Number")}
        body={(rowData: any) => {
          const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);
          const value = rowData?.lotNumber;
          const error = materialFieldErrors[rowData?.id]?.lotNumber;
          return (
            <div className="w-full">
              <Controller
                name={`lotNumber_${rowData.id}`}
                control={form.control}
                render={({ field }) => (
                  <InputText
                    value={value || ""}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      handleInputChange(rowDataIndex, e.target.value, "lotNumber");
                      if (materialFieldErrors[rowData?.id]?.lotNumber) {
                        setMaterialFieldErrors((prev) => {
                          const newErrors = { ...prev };
                          if (newErrors[rowData?.id]) {
                            delete newErrors[rowData?.id].lotNumber;
                            if (Object.keys(newErrors[rowData?.id]).length === 0) {
                              delete newErrors[rowData?.id];
                            }
                          }
                          return newErrors;
                        });
                      }
                    }}
                    className={`w-full ${error ? "p-invalid" : ""}`}
                    placeholder={t("Enter LOT number")}
                  />
                )}
              />
              {error && <small className="p-error">{error}</small>}
            </div>
          );
        }}
        style={{ minWidth: "150px" }}
      />,
      <Column
        key="serialNumber"
        header={t("Serial Number")}
        body={(rowData: any) => {
          const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);
          const value = rowData?.serialNumber;
          const error = materialFieldErrors[rowData?.id]?.serialNumber;
          return (
            <div className="w-full">
              <Controller
                name={`serialNumber_${rowData.id}`}
                control={form.control}
                render={({ field }) => (
                  <InputText
                    value={value || ""}
                    onChange={(e) => {
                      field.onChange(e.target.value);
                      handleInputChange(rowDataIndex, e.target.value, "serialNumber");
                      if (materialFieldErrors[rowData?.id]?.serialNumber) {
                        setMaterialFieldErrors((prev) => {
                          const newErrors = { ...prev };
                          if (newErrors[rowData?.id]) {
                            delete newErrors[rowData?.id].serialNumber;
                            if (Object.keys(newErrors[rowData?.id]).length === 0) {
                              delete newErrors[rowData?.id];
                            }
                          }
                          return newErrors;
                        });
                      }
                    }}
                    className={`w-full ${error ? "p-invalid" : ""}`}
                    placeholder={t("Enter Serial Number")}
                  />
                )}
              />
              {error && <small className="p-error">{error}</small>}
            </div>
          );
        }}
        style={{ minWidth: "150px" }}
      />,
      <Column
        key="expireDate"
        header={t("Expire Date")}
        body={(rowData: any) => {
          const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);
          const value = rowData?.expireDate;
          const error = materialFieldErrors[rowData?.id]?.expireDate;
          return (
            <div className="w-full">
              <Controller
                name={`expireDate_${rowData.id}`}
                control={form.control}
                render={({ field }) => (
                  <Calendar
                    value={value ? new Date(value) : null}
                    onChange={(e) => {
                      field.onChange(e.value);
                      handleInputChange(rowDataIndex, e.value, "expireDate");
                      if (materialFieldErrors[rowData?.id]?.expireDate) {
                        setMaterialFieldErrors((prev) => {
                          const newErrors = { ...prev };
                          if (newErrors[rowData?.id]) {
                            delete newErrors[rowData?.id].expireDate;
                            if (Object.keys(newErrors[rowData?.id]).length === 0) {
                              delete newErrors[rowData?.id];
                            }
                          }
                          return newErrors;
                        });
                      }
                    }}
                    dateFormat="dd/mm/yy"
                    showIcon
                    minDate={new Date()}
                    className={`w-full ${error ? "p-invalid" : ""}`}
                    placeholder={t("Select Date")}
                  />
                )}
              />
              {error && <small className="p-error">{error}</small>}
            </div>
          );
        }}
        style={{ minWidth: "180px" }}
      />,
      <Column
        key="warehouseAmount"
        header={t("Warehouse Amount")}
        body={(rowData: any) => numberBoxTemplate(rowData, "warehouseAmount", true)}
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
        header={t("Entry Amount")}
        body={(rowData: any) => {
          const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);
          const value = rowData?.amount;
          const error = materialFieldErrors[rowData?.id]?.amount;
          return (
            <div className="w-full">
              <Controller
                name={`amount_${rowData.id}`}
                control={form.control}
                render={({ field }) => (
                  <InputText
                    value={value || ""}
                    onChange={(e) => {
                      const v = e?.target?.value;
                      const sanitized = v !== undefined && v !== null ? String(v).replace(/\D/g, "").slice(0, 10) : "";
                      field.onChange(sanitized);
                      handleInputChange(rowDataIndex, sanitized, "amount");
                      if (materialFieldErrors[rowData?.id]?.amount) {
                        setMaterialFieldErrors((prev) => {
                          const newErrors = { ...prev };
                          if (newErrors[rowData?.id]) {
                            delete newErrors[rowData?.id].amount;
                            if (Object.keys(newErrors[rowData?.id]).length === 0) {
                              delete newErrors[rowData?.id];
                            }
                          }
                          return newErrors;
                        });
                      }
                    }}
                    type="number"
                    className={`w-full ${error ? "p-invalid" : ""}`}
                    keyfilter="num"
                    placeholder={t("Enter amount")}
                    min={1}
                    max={9999999999}
                  />
                )}
              />
              {error && <small className="p-error">{error}</small>}
            </div>
          );
        }}
        style={{ minWidth: "120px" }}
      />,

      <Column key="cancel" header="" body={(rowData: any) => cancelTemplate(rowData)} style={{ width: "80px" }} />,
    ];
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    register,
    reset,
  } = useForm<FormData>({
    resolver: yupResolver(validationSchemaLocal),
    defaultValues: {
      reason: "purchase",
      transactionDate: new Date(),
      deliveryNoteNumber: "",
      docNo: "",
      description: "",
      purchaseRequestFormNumber: "",
      countingReceiptNumber: "",
      deliveringPerson: "",
    },
  });

  const reasonType = useWatch({ control, name: "reason" });
  const deliveringPerson = useWatch({ control, name: "deliveringPerson" });

  useEffect(() => {
    if (reasonType === "return_from_assignment" && deliveringPerson) {
      materialData.forEach((row: any) => {
        if (row.materialType) {
          loadMaterials(row.materialType, row.id, deliveringPerson);
        }
      });
    }
  }, [deliveringPerson, reasonType]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <SignumGeneralDialog
        title={isEdit === false ? t("Add Product to Warehouse") : isEdit === true ? t("Edit Warehouse") : ""}
        show={true}
        handleFormClose={handleFormClose}
        dialogStyle={{ width: "90vw" }}
        handleSubmit={handleSubmit(onSubmit)}
        submitButtonLoading={operationLoading}
      >
        <div className="formgrid grid">
          <div className="field col-12 md:col-2">
            <span className="required font-bold required">{t("Transaction Type")}</span>
            <Controller
              name="reason"
              control={control}
              render={({ field }) => (
                <Dropdown
                  {...field}
                  options={reasonTypes}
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
          <div className="field col-12 md:col-2">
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

          {reasonType === "purchase" && (
            <div className="field col-12 md:col-3">
              <span className="font-bold required">{t("SAT No")}</span>
              <InputText
                {...register("purchaseRequestFormNumber")}
                autoComplete="off"
                style={{ width: "100%" }}
                placeholder={t("Enter SAT No")}
              />
              <p style={{ color: "red" }}>{errors.purchaseRequestFormNumber?.message}</p>
            </div>
          )}

          {reasonType === "counting_error" && (
            <div className="field col-12 md:col-3">
              <span className="font-bold required">{t("Counting Receipt Number")}</span>
              <InputText
                {...register("countingReceiptNumber")}
                autoComplete="off"
                style={{ width: "100%" }}
                placeholder={t("Enter counting receipt number")}
              />
              <p style={{ color: "red" }}>{errors.countingReceiptNumber?.message}</p>
            </div>
          )}

          {reasonType === "return_from_assignment" && (
            <div className="field col-12 md:col-3">
              <span className="font-bold required">{t("Person Delivering")}</span>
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
                    placeholder={t("Select User")}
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

          <div className="field col-12 md:col-3">
            <span className="required font-bold required">{t("Delivery Note / Invoice Number")}</span>
            <InputText
              {...register("deliveryNoteNumber")}
              autoComplete="off"
              style={{ width: "100%" }}
              placeholder={t("Enter Delivery Note / Invoice Number")}
            />
            {/* <p style={{ color: "red" }}>{errors.deliveryNoteNumber?.message}</p> */}
          </div>

          <div className="field col-12 md:col-2">
            <span className="required font-bold required">{t("Other Document No")}</span>
            <InputText
              {...register("docNo")}
              autoComplete="off"
              style={{ width: "100%" }}
              placeholder={t("Enter Other Document No")}
            />
            <p style={{ color: "red" }}>{errors.docNo?.message}</p>
          </div>

          <div className="field col-12 md:col-12">
            <span className="required font-bold required">{t("Description")}</span>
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
          {/* <div className="field col-12 md:col-3 tag-field">
            <span className="required font-bold">{t("Tag")}</span>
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

        <form>
          <div className="mt-4">
            <div className="mb-2">
              <span className="required font-bold">{t("Materials")}</span>
            </div>
            {materialValidationError && <p style={{ color: "red" }}>{materialValidationError}</p>}
            <DataTable value={materialData} responsiveLayout="scroll" showGridlines>
              {children}
              {columns()}
            </DataTable>
          </div>

          <div className="flex justify-content-start mt-3">
            <Button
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
        </form>
      </SignumGeneralDialog>
    </form>
  );
}
