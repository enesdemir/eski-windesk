import { AnyCnameRecord } from "dns";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useState, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import {
  useUserInventoryForSparesQuery,
  useUserInventoryForResourcesQuery,
} from "../../../../../graphql/queries/user/user.queries.hooks";
import useToast from "../../../../../hooks/useToast";
import TaskService from "../../../../../services/tasks";

interface Params {
  children?: React.ReactNode;
  task?: any;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  submitted: boolean;
  setSubmitted: React.Dispatch<React.SetStateAction<boolean>>;
  setButtonDisabled: React.Dispatch<React.SetStateAction<boolean>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export const MaterialTable = ({
  children,
  task,
  setShow,
  setSubmitted,
  submitted,
  setButtonDisabled,
  setLoading,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [rowCount, setRowCount] = useState(1);
  const [data, setData] = useState<any>([
    {
      id: 1,
    },
  ]);

  const form = useForm();

  // Fetch both spare and resource inventories
  const {
    data: myDataSpare,
    loading: inventoryLoadingSpare,
    refetch: userRefetchSpare,
  } = useUserInventoryForSparesQuery({});
  const {
    data: myDataResource,
    loading: inventoryLoadingResource,
    refetch: userRefetchResource,
  } = useUserInventoryForResourcesQuery({});

  // Merge both inventories
  const myData = useMemo(() => {
    const spares = (myDataSpare?.userInventory?.materials || []).map((item: any) => ({
      ...item,
      materialType: "Spare",
      relationshipType: "usedSpareOf",
    }));

    const resources = (myDataResource?.userInventoryForResource?.materialsForResource || []).map((item: any) => ({
      ...item,
      materialType: "Resource",
      relationshipType: "usedResourcesOf",
    }));

    // Return both spares and resources for all task types
    return [...spares, ...resources];
  }, [myDataSpare, myDataResource]);

  const inventoryLoading = inventoryLoadingSpare || inventoryLoadingResource;

  useEffect(() => {
    if (submitted) {
      form.handleSubmit(() => onSubmit(data))();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    if (myDataSpare) {
      userRefetchSpare();
    }
    if (myDataResource) {
      userRefetchResource();
    }
  }, [myDataSpare, myDataResource, userRefetchSpare, userRefetchResource]);

  useEffect(() => {
    const hasValidMaterial = data?.some((item: any) => item?.material && item?.amount && item?.amount > 0);
    setButtonDisabled(!hasValidMaterial);
  }, [data, setButtonDisabled]);

  const addMaterial = async (data: any) => {
    // Separate spares and resources
    const spares = data.filter(
      (item: any) => item?.material?.materialType === "Spare" && item?.material && item?.amount,
    );
    const resources = data.filter(
      (item: any) => item?.material?.materialType === "Resource" && item?.material && item?.amount,
    );

    const nodes = [];

    // Add spare parts node
    if (spares.length > 0) {
      const newSpares = spares.map((spare: any) => ({
        id: spare?.material?.properties?.referenceId.toString(),
        amount: spare?.amount,
      }));

      nodes.push({
        label: ["Task"],
        identifier: task?.id?.toString(),
        variableName: "usedSpareOf",
        value: newSpares,
      });
    }

    // Add resources node
    if (resources.length > 0) {
      const newResources = resources.map((resource: any) => ({
        id: resource?.material?.properties?.referenceId.toString(),
        amount: resource?.amount,
      }));

      nodes.push({
        label: ["Task"],
        identifier: task?.id?.toString(),
        variableName: "usedResourcesOf",
        value: newResources,
      });
    }

    if (nodes.length === 0) {
      toast?.current?.show({
        severity: "warn",
        summary: t("Warning"),
        detail: t("No materials to add"),
        life: 3000,
      });
      return;
    }

    setLoading(true);
    await TaskService.addNodeToTask(nodes)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Material added successfully"),
          life: 3000,
        });
        setLoading(false);
        setShow(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err?.response ? err?.response?.data?.message : err?.message,
          life: 3000,
        });
        setLoading(false);
      });
  };

  const onSubmit = (data: any) => {
    addMaterial(data);
  };

  const getFormErrorMessage = () => {
    return form.formState?.errors?.amount ? (
      <small className="p-error">{form.formState.errors?.amount?.message}</small>
    ) : null;
  };

  const numberBoxTemplateTotal = (rowData: any, label: string, disabled: boolean) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    // Get value based on material type
    const value =
      rowData?.material?.materialType === "Spare"
        ? rowData?.material?.inventoryStoredInRelationShip?.usable?.toString()
        : rowData?.material?.inventoryForResourceStoredInRelationShip?.usable?.toString();

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => {
          return (
            <>
              <span className="p-float-label flex flex-row">
                <InputText
                  id={field.name}
                  value={value}
                  onChange={(e: any) => {
                    handleInputChange(rowDataIndex, e?.target?.value, label);
                    field.onChange(e?.target?.value);
                  }}
                  type="number"
                  className="w-7rem"
                  disabled={disabled}
                />
              </span>
            </>
          );
        }}
      />
    );
  };

  const numberBoxTemplateAmount = (rowData: any, label: string, disabled: boolean, max: number, min?: number) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    const value = rowData?.amount;

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => {
          return (
            <>
              <span className="p-float-label flex flex-row">
                <InputText
                  id={field.name}
                  value={value}
                  onChange={(e: any) => {
                    handleInputChange(rowDataIndex, e?.target?.value, label);
                    field.onChange(e?.target?.value);
                  }}
                  type="number"
                  className="w-7rem required"
                  disabled={disabled}
                  min={min}
                />
              </span>
            </>
          );
        }}
      />
    );
  };

  const textBoxTemplate = (rowData: any, label: string, disabled: boolean) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    // Get measurement unit based on material type
    const value =
      rowData?.material?.materialType === "Spare"
        ? rowData?.material?.type?.measurementUnit?.properties?.name
        : rowData?.material?.typeForResource?.measurementUnitForResource?.properties?.name;

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => {
          return (
            <>
              <span className="p-float-label flex flex-row">
                <InputText
                  id={field?.name}
                  value={value}
                  onChange={(e: any) => {
                    handleInputChange(rowDataIndex, e.target.value, label);
                    field?.onChange(e.target.value);
                  }}
                  type="text"
                  className="w-15rem"
                  disabled={disabled}
                />
              </span>
            </>
          );
        }}
      />
    );
  };

  const dropdownTemplate = (rowData: any, label: string) => {
    const rowDataIndex = data.findIndex((row: any) => row?.id === rowData?.id);

    let value = rowData?.material;

    return (
      <Controller
        name="name"
        control={form.control}
        render={({ field }) => (
          <Dropdown
            id={label}
            value={value}
            optionLabel="properties.name"
            options={myData || []}
            focusInputRef={field.ref}
            onChange={(e) => {
              field.onChange(e.value);
              handleInputChange(rowDataIndex, e?.target?.value, label);
            }}
            className="w-26rem required"
            filter
            emptyMessage={t("No Data Found")}
            itemTemplate={(option) => (
              <div className="flex align-items-center">
                <span>{option.properties.name}</span>
                <span className="ml-2 text-sm" style={{ color: "#888" }}>
                  ({t(option.materialType)})
                </span>
              </div>
            )}
          />
        )}
      />
    );
  };

  const cancelTemplate = (rowData: any) => {
    return (
      <div className="w-3rem flex justify-content-center">
        <Button
          icon="pi pi-minus"
          className="p-button-rounded p-button-secondary "
          onClick={(e: any) => {
            setData(data.filter((row: any) => row.id !== rowData.id));
            e.preventDefault();
          }}
        />
      </div>
    );
  };

  const handleInputChange = (rowDataIndex: any, newValue: any, label?: string) => {
    const updatedRowData = [...data];

    if (label === "amount") {
      updatedRowData[rowDataIndex].amount = newValue;
    } else if (label === "material") {
      updatedRowData[rowDataIndex].material = newValue;
      updatedRowData[rowDataIndex].totalCount = newValue?.properties?.count;
    }
    setData(updatedRowData);
  };

  const columnnGroups = () => {
    return [
      <Column
        key="materials-list"
        className="w-9rem"
        header={t("Materials List")}
        body={(data: any) => {
          return dropdownTemplate(data, "material");
        }}
      ></Column>,
      <Column
        key="warehouse-amount"
        className="w-9rem"
        header={t("Warehouse Amount")}
        body={(data: AnyCnameRecord) => {
          return numberBoxTemplateTotal(data, "totalCount", true);
        }}
      ></Column>,
      <Column
        key="unit"
        className="w-9rem"
        header={t("Unit")}
        body={(data: any) => {
          return textBoxTemplate(data, "unit", true);
        }}
      ></Column>,
      <Column
        key="amount"
        className="w-9rem"
        header={t("Amount")}
        body={(data: any) => {
          return numberBoxTemplateAmount(data, "amount", false, data?.totalCount, 1);
        }}
      ></Column>,
      <Column
        key="cancel"
        className="w-9rem"
        header={t("Cancel")}
        body={(data: any) => {
          return cancelTemplate(data);
        }}
      ></Column>,
    ];
  };

  const columns = () => {
    return columnnGroups().map((col, i) => col);
  };

  return (
    <div>
      <form>
        <DataTable value={data} tableStyle={{ width: "25rem" }} loading={inventoryLoading}>
          {children}
          {columns()}
        </DataTable>

        <div style={{ textAlign: "right" }}>{getFormErrorMessage()}</div>

        <div className="flex justify-content-between">
          <Button
            icon="pi pi-plus"
            className="p-button-rounded p-button-success mr-2 ml-4 mt-4"
            onClick={(e: any) => {
              setRowCount(rowCount + 1);
              setData([...data, { id: rowCount + 1 }]);
              e.preventDefault();
            }}
            title={t("Add New Material")}
          />
        </div>
      </form>
    </div>
  );
};
