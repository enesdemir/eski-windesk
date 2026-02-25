// sparePartTable ve MaterialRequestTable olarak componentler oluşturuldu. Bu sayfa şimdilik kullanılmıyor. Kaldırılacak.
import { Button } from "primereact/button";
import { Column, ColumnBodyOptions } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "../../../../../../app/hook";
import { SignumLoading } from "../../../../../../components/SignumComponents";
import { useUserInventoryForSparesQuery } from "../../../../../../graphql/queries/user/user.queries.hooks";
import {
  useWareHouseLazyQuery,
  useWareHousesLazyQuery,
} from "../../../../../../graphql/queries/facility/warehouse.queries.hooks";
import useToast from "../../../../../../hooks/useToast";
import SpareService from "../../../../../../services/spare";
import TaskService from "../../../../../../services/tasks";
import WorkSpaceService from "../../../../../../services/workspace";
import { TaskType } from "@/Enums/Workorder/workorder.enum";

interface Params {
  children?: React.ReactNode;
  formData?: any;
  setFormData?: React.Dispatch<React.SetStateAction<any>>;
  onSubmitForm?: any;
  task?: any;
  show: boolean;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  actionType: any;
  isMaterialRequest?: boolean;
}
export const SpareInputTable = ({
  children,
  task,
  formData,
  setFormData,
  onSubmitForm,
  show,
  setShow,
  actionType,
  isMaterialRequest,
}: Params) => {
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  // const [selectedSpare, setSelectedSpare] = useState<any>(null);
  const [selectedSpare, setSelectedSpare] = useState<any>([
    {
      id: 1,
    },
  ]);

  const [rowCount, setRowCount] = useState(1);
  const [data, setData] = useState<any>([
    {
      id: 1,
    },
  ]);
  const [loading, setLoading] = useState(false);

  // const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);

  const schema = yup.object({
    // email: yup.string().required(t("This field is required")),
  });
  const [spares, setSpares] = useState<any>([]);
  const [description, setDescription] = useState<string>("");
  const [taskName, setTaskName] = useState<string>("");
  const [defaultWorkSpaceId, setDefaultWorkSpaceId] = useState<string>("");
  const auth = useAppSelector((state: any) => state.auth);
  // const { register, handleSubmit, watch, control, setValue, reset  } = useForm({
  //     defaultValues: {
  //         ...data
  //     }
  //     // ,
  //     // resolver: yupResolver(schema)
  // });

  const form = useForm();

  const {
    data: myData,
    loading: inventoryLoading,
    // error,
    refetch: userRefetch,
  } = useUserInventoryForSparesQuery({});

  const [
    fetchSingleWareHouse,
    {
      data: warehouseMaterials,
      // loading: warehouseLoading,
      // error: warehouseError,
      refetch: warehouseRefetch,
    },
  ] = useWareHouseLazyQuery({
    variables: {
      wareHouseId: 0,
    },
  });

  // if (warehouseLoading) return <LoadingScreen />;
  // if (inventoryLoading) return <LoadingScreen />;

  useEffect(() => {
    if (warehouseMaterials) {
      warehouseRefetch();
    }
  }, [warehouseMaterials, warehouseRefetch]);

  useEffect(() => {
    if (myData) {
      userRefetch();
    }
  }, [myData, userRefetch]);

  // console.log(warehouseLoading, "warehouse loading")
  //for all warehouses

  const [getWarehousesLazy, { error: whError, data: whData }] = useWareHousesLazyQuery({});

  useEffect(() => {
    getWarehousesLazy()
      .then((res) => {
        fetchSingleWareHouse({
          variables: {
            wareHouseId: res.data?.wareHouses?.[0]?.id as number,
          },
        });
        return res;
      })
      .then((res) => {
        return res;
      });
  }, []);

  useEffect(() => {
    SpareService.findSpares({ page: 1, limit: 1000, orderBy: "ASC" })
      .then((res) => {
        // console.log("sparessssssssssssssssss", res?.data?.children)
        setSpares(res?.data?.children);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  }, []);

  useEffect(() => {
    data?.map((item: any) => {
      if (item?.sparePart && item?.amount && item?.amount > 0) {
        setButtonDisabled(false);
      } else {
        setButtonDisabled(true);
      }
    });
  }, [data]);

  useEffect(() => {
    let userId = auth.auth.id;
    if (userId) {
      WorkSpaceService.getDefaultWorkSpaceOfUser(userId)
        .then((response) => {
          let workSpaceId = response.data.id;
          setDefaultWorkSpaceId(workSpaceId);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    }
  }, [auth]);

  const addSpare = async (data: any) => {
    const newSpare = data.map((spare: any) => {
      return {
        id: spare?.sparePart?.properties?.referenceId.toString(),
        amount: spare?.amount,
      };
    });

    const spareNode = {
      label: ["Task"],
      identifier: task?.task?.id?.toString(),
      variableName: "usedSpareOf",
      value: newSpare,
    };
    // console.log("spareNode", spareNode)
    // console.log("new spare", newSpare)

    setLoading(true);
    await TaskService.addNodeToTask([spareNode])
      .then(async (res) => {
        // console.log(res, "resssssssssssssssss")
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

  const sendMaterialRequest = async (data: any) => {
    // console.log(data, "dataaaaa")

    const newReqMaterial = data.map((material: any) => {
      return {
        id: material?.sparePart?.properties?.referenceId?.toString(),
        amount: material?.amount,
        label: ["Spare"],
      };
    });

    let taskParams = {
      idLabel: {
        label: ["WorkSpace"],
        identifier: defaultWorkSpaceId?.toString(),
      },
      tag: ["depo"],
      name: taskName,
      description: description,
      originiatedBy: {
        id: task?.task?.id.toString(),
        labels: ["Task"],
      },
      templatedBy: [TaskType.MaterialRequest],
      requestedSpareOf: newReqMaterial,
    };

    setLoading(true);
    // console.log("selectedSpare", selectedSpare);
    await TaskService.createTask(taskParams)
      .then(async (res) => {
        // console.log(res, "reeeeeees create depo task ");
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Warehouse Task Created"),
          life: 3000,
        });
        setLoading(false);
        setShow(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
      });
  };

  const onSubmit = (data: any) => {
    if (actionType === "material") {
      sendMaterialRequest(data);
    }
    if (actionType === "spare") {
      addSpare(data);
    }
  };

  const getFormErrorMessage = (name1: any) => {
    return form.formState?.errors?.amount ? (
      <small className="p-error">{form.formState.errors?.amount?.message}</small>
    ) : null;
  };

  const numberBoxTemplateTotal = (rowData: any, column: any, label: string, disabled: boolean, defVal?: string) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    // const field = column?.field;
    const value = rowData?.totalCount;

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field, fieldState }) => {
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
                {/* //todo add error message for hour-minute format or prevent enter wrong value*/}
              </span>
            </>
          );
        }}
      />
    );
  };

  const numberBoxTemplateAmount = (
    rowData: any,
    column: any,
    label: string,
    disabled: boolean,
    max: number,
    min?: number,
  ) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    // const field = column?.field;
    const value = rowData?.effort;

    return (
      <Controller
        name={label}
        control={form.control}
        // rules={{ max: { value: max, message: t('Amount can not be greater than total count.') }, min: min }}
        render={({ field, fieldState }) => {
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
                  // max={max}
                  min={min}
                />
                {/* //todo add error message for hour-minute format or prevent enter wrong value*/}
              </span>
            </>
          );
        }}
      />
    );
  };

  const textBoxTemplate = (rowData: any, column: any, label: string, disabled: boolean) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    // const field = column?.field;
    const value = rowData?.unit;

    // console.log("row data", rowData)

    return (
      <Controller
        name={label}
        control={form.control}
        // rules={{ required: 'Name - Surname is required.' }}
        render={({ field, fieldState }) => {
          return (
            <>
              <span className="p-float-label flex flex-row">
                <InputText
                  id={field?.name}
                  // value={selectedSpare?.measurementUnit}
                  value={value}
                  // value={"kilobecquerel/santimetre kare"}

                  // className={classNames({ 'p-invalid': fieldState.error })}
                  onChange={
                    // field.onChange
                    (e: any) => {
                      handleInputChange(rowDataIndex, e.target.value, label);
                      field?.onChange(e.target.value);
                    }
                  }
                  type="text"
                  className="w-15rem"
                  disabled={disabled}
                />

                {/*  <InputMask
                                    value={value}
                                    mask="99:99"

                                    onChange={(e: any) => {
                                        const inputValue = e.target.value;
                                        // Regex pattern to match "HH:MM" format
                                        const pattern = /^([01]?[0-9]|2[0-3]):[0-5]?[0-9]$/;

                                        console.log("pattern", pattern.test(inputValue))
                                        if (pattern.test(inputValue)) {
                                            handleInputChange(rowDataIndex, inputValue, label)

                                        } else {
                                            setButtonDisabled(true)
                                        }
                                    }}
                                    placeholder="HH:MM"
                                    maxLength={4}
                                    className='w-5rem'

                                /> */}

                {/* //todo add error message for hour-minute format or prevent enter wrong value*/}
              </span>
              {/* {getFormErrorMessage(field.name)} */}
            </>
          );
        }}
      />
    );
  };

  const dropdownTemplate = (rowData: any, column: any, label: string) => {
    const rowDataIndex = data.findIndex((row: any) => row?.id === rowData?.id);

    // const field = column?.field;
    // console.log("row dataaaaaaaaaaaaaaaaaaaaa", rowData?.sparePart?.id, "sparesssssssss", spares)
    // const newDataMat = spares.filter((spar: any) => spar?.id !== rowData?.sparePart?.id)
    // setNewSpares(newDataMat)
    // console.log(newDataMat, "new data mat")
    let value = rowData?.sparePart;

    // const efforts = [
    //   { name: "Way", code: "W1" },
    //   { name: "Work", code: "W2" },
    // ];

    return (
      <Controller
        name="name"
        control={form.control}
        render={({ field, fieldState }) => (
          <Dropdown
            id={label}
            value={value}
            // value={{name:"SİGORTALI YÜK AYIRICILI TRAFO KORUMA HÜC", id:1}}

            optionLabel="properties.name"
            // options={spares}
            // options={isMaterialRequest ? spares : myData?.UserInventory?.materials || []} //? for graphql changes
            options={
              isMaterialRequest && warehouseMaterials?.wareHouse?.materials
                ? warehouseMaterials?.wareHouse?.materials
                : myData?.userInventory?.materials || []
            } //? for graphql changes
            focusInputRef={field.ref}
            onChange={(e) => {
              field.onChange(e.value);
              handleInputChange(rowDataIndex, e?.target?.value, label);
              // setSelectedSpare(e.value)
              // console.log("e", e)
            }}
            className="w-26rem"
            filter
            emptyMessage={t("No Data Found")}

          />
        )}
      />
    );
  };

  const cancelTemplate = (rowData: any, column: any, label: string, options: any) => {
    // const field = column?.field;
    // const value = rowData?.[field];
    return (
      <div className="w-3rem flex justify-content-center">
        <Button
          icon="pi pi-minus"
          className="p-button-rounded p-button-secondary "
          onClick={(e: any) => {
            setData(data.filter((row: any) => row.id !== rowData.id));
            e.preventDefault();
            // setData((prevData: any) => {
            //     return prevData.filter((row: any) => row.id !== rowData.id)
            // }

            // )

            // setRowCount(rowCount - 1);

            form.setValue("effort", 5);
          }}
        />
      </div>
    );
  };

  const effortType = [
    { name: "Work", code: "Work" },
    { name: "Way", code: "Way" },
  ];

  const handleInputChange = (rowDataIndex: any, newValue: any, label?: string) => {
    const updatedRowData = [...data];
    if (label === "amount") {
      updatedRowData[rowDataIndex].amount = newValue;
    } else if (label === "totalCount") {
      updatedRowData[rowDataIndex].totalCount = newValue;
    } else if (label === "sparePart") {
      // console.log("updatedRowData[rowDataIndex]", updatedRowData[rowDataIndex]);
      updatedRowData[rowDataIndex].sparePart = newValue;
      // updatedRowData[rowDataIndex].unit = isMaterialRequest ? newValue?.properties?.measurementUnit  :newValue?.measurementUnit; //! here we set Unit and total count when we select spare part
      // updatedRowData[rowDataIndex].totalCount = newValue?.count;
      updatedRowData[rowDataIndex].unit = newValue?.properties?.measurementUnit; //! here we set Unit and total count when we select spare part

      // updatedRowData[rowDataIndex].totalCount = isMaterialRequest ? newValue?.properties?.count : newValue?.amount;//? for graphql changes
      updatedRowData[rowDataIndex].totalCount = newValue?.properties?.count; //? for graphql changes

      // // updatedRowData[rowDataIndex].totalCount = newValue?.amount; //with graphQL changes count change to amount
    } else if (label === "unit") {
      updatedRowData[rowDataIndex].unit = newValue;
    }

    // console.log("updatedRowData", updatedRowData)
    setData(updatedRowData);
  };

  const columnnGroups = () => {
    return [
      <Column
        className="w-9rem"
        header={t("Materials List")}
        body={(data: any, options: ColumnBodyOptions) => {
          return dropdownTemplate(data, options.column, "sparePart");
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Warehouse Amount")}
        body={(data: any, options: ColumnBodyOptions) => {
          let defaultValue = selectedSpare?.count?.toString();
          return numberBoxTemplateTotal(data, options.column, "totalCount", true, defaultValue);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Unit")}
        body={(data: any, options: ColumnBodyOptions) => {
          return textBoxTemplate(data, options.column, "unit", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Amount")}
        body={(data: any, options: ColumnBodyOptions) => {
          return numberBoxTemplateAmount(data, options.column, "amount", false, data?.totalCount, 1);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Cancel")}
        body={(data: any, options: ColumnBodyOptions) => {
          return cancelTemplate(data, options.column, "cancel", effortType);
        }}
      ></Column>,
    ];
  };

  const columns = () => {
    return columnnGroups().map((col, i) => col);
  };

  return (
    <div>
      {actionType === "material" && (
        <div className="grid">
          <div className="col-12">
            {/* <span className="font-bold">{t("Warehouse Task Definition")}</span> */}
            <span className="font-bold">{t("Subject")}</span>

            <InputText
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              style={{ width: "100%" }}
              className="mt-3"
            />
          </div>
          <div className="col-12">
            {/* <span className="font-bold">{t("Warehouse Task Description")}</span> */}
            <span className="font-bold">{t("Detail")}</span>

            <InputTextarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={{ width: "100%" }}
              rows={5}
              className="mt-3"
            />
          </div>
        </div>
      )}
      <form onSubmit={form.handleSubmit(() => onSubmit(data))}>
        {inventoryLoading ? (
          <SignumLoading />
        ) : (
          <DataTable
            value={data}
            tableStyle={{ width: "25rem" }}
            // selectionMode="single"
            // selection={selectedRow}
            // onSelectionChange={(e) => setSelectedRow(e.value)}
            // showGridlines
          >
            {children}
            {columns()}
          </DataTable>
        )}

        <div style={{ textAlign: "right" }}>{getFormErrorMessage("amount")}</div>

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

          {actionType === "spare" && (
            <Button
              icon="pi pi-check"
              className=" mt-8 w-9rem bg-primaryLight-500 "
              type="submit"
              label={t("Add")}
              title={t("Add")}
              disabled={buttonDisabled}
              loading={loading}
            />
          )}

          {actionType === "material" && (
            <Button
              icon="pi pi-check"
              className="mt-8 bg-primaryLight-500 "
              type="submit"
              label={t("Send Request")}
              title={t("Send Request")}
              disabled={buttonDisabled}
              loading={loading}
              // onClick={(e: any) => {
              //     e.preventDefault();
              //     sendMaterialRequest(data)
              // }}
            />
          )}
        </div>
      </form>
    </div>
  );
};
