import { AnyCnameRecord } from "dns";
import { Button } from "primereact/button";
import { Column, ColumnBodyOptions } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { SignumLoading } from "../../../../../components/SignumComponents";
import { useUserInventoryForSparesQuery } from "../../../../../graphql/queries/user/user.queries.hooks";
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
export const SparePartTable = ({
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
  const {
    data: myData,
    loading: inventoryLoading,
    refetch: userRefetch,
  } = useUserInventoryForSparesQuery({});
  useEffect(() => {
    if (submitted) {
      form.handleSubmit(() => onSubmit(data))();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    console.log("myData", myData);
    console.log("inventoryLoading", inventoryLoading);
  }, [inventoryLoading]);

  useEffect(() => {
    if (myData) {
      userRefetch();
    }
  }, [myData, userRefetch]);

  useEffect(() => {
    data?.map((item: any) => {
      if (item?.sparePart && item?.amount && item?.amount > 0) {
        setButtonDisabled(false);
      } else {
        setButtonDisabled(true);
      }
    });
  }, [data]);

  const addSpare = async (data: any) => {
    const newSpare = data.map((spare: any) => {
      return {
        id: spare?.sparePart?.properties?.referenceId.toString(),
        amount: spare?.amount,
      };
    });

    const spareNode = {
      label: ["Task"],
      identifier: task?.id?.toString(),
      variableName: "usedSpareOf",
      value: newSpare,
    };

    setLoading(true);
    await TaskService.addNodeToTask([spareNode])
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Spare added successfully"),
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
    addSpare(data);
  };

  const getFormErrorMessage = () => {
    return form.formState?.errors?.amount ? (
      <small className="p-error">{form.formState.errors?.amount?.message}</small>
    ) : null;
  };

  const numberBoxTemplateTotal = (rowData: any, label: string, disabled: boolean) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    const value = rowData?.sparePart?.inventoryStoredInRelationShip?.usable?.toString();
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

  const numberBoxTemplateAmount = (
    rowData: any,
    label: string,
    disabled: boolean,
    max: number,
    min?: number,
  ) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    const value = rowData?.effort;

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field}) => {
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

    const value = rowData?.sparePart?.type?.measurementUnit?.properties?.name;

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field}) => {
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

    let value = rowData?.sparePart;

    return (
      <Controller
        name="name"
        control={form.control}
        render={({ field}) => (
          <Dropdown
            id={label}
            value={value}
            optionLabel="properties.name"
            options={myData?.userInventory?.materials || []}
            focusInputRef={field.ref}
            onChange={(e) => {
              field.onChange(e.value);
              handleInputChange(rowDataIndex, e?.target?.value, label);
            }}
            className="w-26rem required"
            filter
            emptyMessage={t("No Data Found")}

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
            form.setValue("effort", 5);
          }}
        />
      </div>
    );
  };

  const handleInputChange = (rowDataIndex: any, newValue: any, label?: string) => {
    const updatedRowData = [...data];

    if (label === "amount") {
      updatedRowData[rowDataIndex].amount = newValue;
    } else if (label === "sparePart") {
      updatedRowData[rowDataIndex].sparePart = newValue;
      updatedRowData[rowDataIndex].totalCount = newValue?.properties?.count;
    }
    setData(updatedRowData);
  };

  const columnnGroups = () => {
    return [
      <Column
        className="w-9rem"
        header={t("Materials List")}
        body={(data: any) => {
          return dropdownTemplate(data, "sparePart");
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Warehouse Amount")}
        body={(data: AnyCnameRecord) => {
          return numberBoxTemplateTotal(data, "totalCount", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Unit")}
        body={(data: any) => {
          return textBoxTemplate(data, "unit", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Amount")}
        body={(data: any) => {
          return numberBoxTemplateAmount(data, "amount", false, data?.totalCount, 1);
        }}
      ></Column>,
      <Column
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
            title={"Add New State"}
          />
        </div>
      </form>
    </div>
  );
};
