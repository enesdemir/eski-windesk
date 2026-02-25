import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import { useAppSelector } from "../../../../../../app/hook";
import { SignumGeneralDialog } from "../../../../../../components/SignumComponents";
import { useSubTaskMaterialRequestMutation } from "../../../../../../graphql/mutations/workorder/maintenanceTask.mutation.hooks";
import { useGetTypesForMaterialRequestLazyQuery } from "../../../../../../graphql/queries/asset/type.queries.hooks";
import { OrderBy, SuperSet } from "../../../../../../graphql/types/asset.types";
import useToast from "../../../../../../hooks/useToast";
import TaskService from "../../../../../../services/tasks";
import WorkSpaceService from "../../../../../../services/workspace";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { useMaterial_Request_Fault_TaskMutation } from "@/graphql/mutations/workorder/createFaultTask.mutation.hooks";

interface Params {
  children?: React.ReactNode;
  materialRequestDialogShow: boolean;
  setMaterialRequestDialogShow: React.Dispatch<React.SetStateAction<boolean>>;
  checkListValueId: number | null;
}

export const MaterialRequestDialog = ({
  children,
  materialRequestDialogShow,
  setMaterialRequestDialogShow,
  checkListValueId,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [rowCount, setRowCount] = useState(1);
  const [materialData, setMaterialData] = useState<any>([
    {
      id: 1,
    },
  ]);
  const [defaultWorkSpaceId, setDefaultWorkSpaceId] = useState<string>("");
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const auth = useAppSelector((state: any) => state.auth);
  const searchKey = useRef<string>("");

  const schema = yup.object({
    taskName: yup.string().required(t("This field is required")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const form = useForm();

  const [fetchTypes, { data: typeData, loading: typeLoading }] = useGetTypesForMaterialRequestLazyQuery({
    fetchPolicy: "no-cache",
  });

  const [
    subTaskMaterialRequestMutation,
    { data: materialRequestData, loading: materialRequestLoading, error: materialRequestError },
  ] = useSubTaskMaterialRequestMutation({
    variables: {
      subTaskMaterialRequestInput: {
        idLabel: {
          label: ["WorkSpace"],
          identifier: "", // workspace id
        },
        tag: ["depo"],
        name: "",
        description: "",
        originiatedBy: {
          id: "", //checklist value id
          labels: ["CheckListValue"],
        },
        templatedBy: [TaskType.MaterialRequest],
        requestedSpareOf: [
          {
            id: "", // type id of related the spare part
            materialId: [
              {
                id: "", // spare part id
                properties: {
                  count: 3000, // spare part total amount (count)
                },
              },
            ],
            amount: 12, // spare part requested amount
            label: ["Spare"],
          },
        ],
      },
    },
  });

  const handleFetchTypes = () => {
    fetchTypes({
      variables: {
        options: {
          page: "1",
          limit: "100",
          orderBy: "ASC" as OrderBy,
          orderByColumn: "name",
          withSpare: true,
        },
        where: {
          superSet: "Spare" as SuperSet,
          searchString: searchKey.current,
        },
      },
    })
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    if (submitted) {
      handleSubmit(onSubmit)();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    handleFetchTypes();
  }, []);

  const newTypeData = (res: any) => {
    if (!res?.types.length) return [];

    let types = res?.types.map((type: any) => {
      let totalAmount = 0;
      if (type.materials.length > 0) {
        type.materials.map((material: any) => {
          totalAmount = material.properties.count;
        });
      }
      return { ...type, totalCount: totalAmount };
    });
    return types;
  };

  const memorizedNewTypeData = useMemo(() => newTypeData(typeData), [typeData, searchKey]);

  useEffect(() => {
    materialData?.map((item: any) => {
      if (item?.sparePart && item?.amount && item?.amount > 0) {
        setButtonDisabled(false);
      } else {
        setButtonDisabled(true);
      }
    });
  }, [materialData]);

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
  const [materialRequestFaultTaskMutation, {}] = useMaterial_Request_Fault_TaskMutation({
    variables: {
      createTaskInput: {
        createTaskParamsInput: {
          isMyWork: null,
        },
        createTaskRelationsInCodeInput: {
          templatedBy: "",
        },
        createTaskRelationsInIdInput: {
          originiatedBy: null,
        },
        createTaskRelationsOutInput: {
          requestedSpareOf: [
            {
              id: null,
              label: null,
              amount: null,
              materialId: [
                {
                  id: null,
                  properties: {
                    count: null,
                  },
                },
              ],
            },
          ],
          requestedBy: [
            {
              id: null,
              label: null,
            },
          ],
        },
        taskPropsInput: {
          name: null,
          description: null,
          tag: null,
          timeZone: "",
        },
      },
    },
  });
  console.log(checkListValueId?.toString(), "checkListValueId");
  const onSubmit = async (data: any) => {
    const newReqMaterial = materialData.map((material: any) => {
      return {
        id: material?.sparePart?.id.toString(),
        label: ["Type"],
        amount: isNaN(parseFloat(material?.amount)) ? 0 : parseFloat(material?.amount),
        materialInput: {
          id: material?.sparePart?.materials?.[0]?.id.toString(),
          label: ["Spare"], // or another appropriate label if needed
        },
      };
    });
    //test
    let taskParams: any = {
      createTaskParamsInput: {
        isMyWork: true,
      },
      createTaskRelationsInCodeInput: {
        templatedBy: "MaterialRequest001",
      },
      createTaskRelationsInIdInput: {
        originiatedBy: checkListValueId?.toString(),
      },
      createTaskRelationsOutInput: {
        requestedSpareOf: newReqMaterial,
        requestedBy: [
          {
            id: auth.auth.id as string,
            label: ["User"],
          },
        ],
      },
      taskPropsInput: {
        name: data.taskName,
        description: data.description,
        tag: ["depo"],
        timeZone: "Turkey",
      },
    };
    setLoading(true);

    await materialRequestFaultTaskMutation({
      variables: {
        createTaskInput: taskParams,
      },
    })
      .then(async () => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Warehouse Task Created"),
          life: 3000,
        });
        setLoading(false);
        setMaterialRequestDialogShow(false);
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

  const getFormErrorMessage = () => {
    return form.formState?.errors?.amount ? (
      <small className="p-error">{form.formState.errors?.amount?.message}</small>
    ) : null;
  };

  const numberBoxTemplateTotal = (rowData: any, label: string, disabled: boolean) => {
    const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);

    const value = rowData?.totalCount;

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

  const numberBoxTemplateAmount = (rowData: any, label: string, disabled: boolean, min?: number) => {
    const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);

    const value = rowData?.effort;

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
    const rowDataIndex = materialData?.findIndex((row: any) => row?.id === rowData?.id);
    const value = rowData?.unit;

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

  const handleKeyDown = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      searchKey.current = _searchKey;
      handleFetchTypes();
    }
  };

  const handleChange = async (e: any) => {
    if (e.target.value === "") {
      searchKey.current = "";
      handleFetchTypes();
    }
  };

  const filterTemplate = () => {
    return (
      <span className="p-input-icon-left" style={{ width: "100%" }}>
        <i className="pi pi-search" />
        <InputText
          style={{ width: "100%" }}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
          placeholder={t("Search")}
        />
      </span>
    );
  };

  const dropdownTemplate = (rowData: any, label: string) => {
    const rowDataIndex = materialData.findIndex((row: any) => row?.id === rowData?.id);

    let value = rowData?.sparePart;

    return (
      <Controller
        name="name"
        control={form.control}
        render={({ field }) => (
          <Dropdown
            id={label}
            value={value}
            optionLabel="properties.name"
            options={memorizedNewTypeData}
            focusInputRef={field.ref}
            onChange={(e) => {
              field.onChange(e.value);
              handleInputChange(rowDataIndex, e?.target?.value, label);
            }}
            className="w-26rem"
            filter
            filterTemplate={filterTemplate}
            onHide={() => {
              if (searchKey.current !== "") {
                searchKey.current = "";
                handleFetchTypes();
              }
            }}
            emptyMessage={typeLoading ? <ProgressSpinner /> : t("No Data Found")}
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
            setMaterialData(materialData.filter((row: any) => row.id !== rowData.id));
            e.preventDefault();
          }}
        />
      </div>
    );
  };

  const handleInputChange = (rowDataIndex: any, newValue: any, label?: string) => {
    const updatedRowData = [...materialData];
    if (label === "amount") {
      updatedRowData[rowDataIndex].amount = newValue;
    } else if (label === "sparePart") {
      updatedRowData[rowDataIndex].sparePart = newValue;
      updatedRowData[rowDataIndex].unit = newValue?.measurementUnit.properties.name;
      updatedRowData[rowDataIndex].totalCount = newValue?.totalCount;
    }
    setMaterialData(updatedRowData);
  };

  const columnnGroups = () => {
    return [
      <Column
        className="w-9rem"
        header={t("Materials List")}
        body={(materialData: any) => {
          return dropdownTemplate(materialData, "sparePart");
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Warehouse Amount")}
        body={(materialData: any) => {
          return numberBoxTemplateTotal(materialData, "totalCount", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Unit")}
        body={(materialData: any) => {
          return textBoxTemplate(materialData, "unit", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Amount")}
        body={(materialData: any) => {
          return numberBoxTemplateAmount(materialData, "amount", false, 1);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Cancel")}
        body={(materialData: any) => {
          return cancelTemplate(materialData);
        }}
      ></Column>,
    ];
  };

  const columns = () => {
    return columnnGroups().map((col, index) => col);
  };

  // const columns = () => {
  //   return columnnGroups().map((col, index) => (
  //     <div key={index}>{col}</div>
  //   ));
  // };

  return (
    <SignumGeneralDialog
      show={materialRequestDialogShow}
      setShow={setMaterialRequestDialogShow}
      title={t("Request Material for The ChecK List")}
      dialogStyle={{ width: "auto" }}
      handleSubmit={() => {
        setSubmitted(true);
      }}
      submitButtonDisabled={buttonDisabled}
      submitButtonLoading={materialRequestLoading}
      modal={false}
    >
      {" "}
      <form>
        <div className="grid">
          <div className="col-12">
            <span className="font-bold required">{t("Subject")}</span>
            <InputText autoComplete="off" {...register("taskName")} style={{ width: "100%" }} className="mt-3" />
            <p style={{ color: "red" }} id="ClientTypeFormNameErrorMsg">
              {errors.taskName?.message}
            </p>
          </div>
          <div className="col-12">
            <span className="font-bold">{t("Detail")}</span>
            <InputTextarea
              autoComplete="off"
              {...register("description")}
              style={{ width: "100%" }}
              rows={5}
              className="mt-3"
            />
          </div>
        </div>
        <DataTable value={materialData} tableStyle={{ width: "25rem" }}>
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
              setMaterialData([...materialData, { id: rowCount + 1 }]);
              e.preventDefault();
            }}
            title={"Add New State"}
          />
        </div>
      </form>
    </SignumGeneralDialog>
  );
};
