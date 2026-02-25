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
import { useGetTypesForMaterialRequestLazyQuery } from "../../../../../../graphql/queries/asset/type.queries.hooks";
import { OrderBy, SuperSet } from "../../../../../../graphql/types/asset.types";
import useToast from "../../../../../../hooks/useToast";
import WorkSpaceService from "../../../../../../services/workspace";
import { useSubTaskMaterialRequestForResourceMutation } from "../../../../../../graphql/mutations/workorder/supportTask.mutation.hooks";
import { GetTypesForMaterialRequestQuery } from "../../../../../../graphql/types/asset.types";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { useResource_Request_Additional_Service_TaskMutation } from "@/graphql/mutations/workorder/createAdditionalService.mutation.hooks";

interface IResourceData {
  id: number;
  resource?: GetTypesForMaterialRequestQuery["types"][];
  amount?: number;
  unit?: string;
  totalCount?: number;
}

interface IData {
  description: string;
  taskName: string;
}

interface Params {
  children?: React.ReactNode;
  resourceRequestDialogShow: boolean;
  setResourceRequestDialogShow: React.Dispatch<React.SetStateAction<boolean>>;
  checkListValueId: number | null;
}

export const ResourceRequestDialog = ({
  children,
  resourceRequestDialogShow,
  setResourceRequestDialogShow,
  checkListValueId,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [rowCount, setRowCount] = useState(1);
  const [resourceData, setResourceData] = useState<IResourceData[]>([
    {
      id: 1,
    },
  ]);
  const [defaultWorkSpaceId, setDefaultWorkSpaceId] = useState<string>("");
  const [buttonDisabled, setButtonDisabled] = useState<boolean>(true);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const auth = useAppSelector((state) => state.auth);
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

  // const [
  //   subTaskMaterialRequestMutation,
  //   { data: materialRequestData, loading: materialRequestLoading, error: materialRequestError },
  // ] = useSubTaskMaterialRequestMutation({
  //   variables: {
  //     subTaskMaterialRequestInput: {
  //       idLabel: {
  //         label: ["WorkSpace"],
  //         identifier: "", // workspace id
  //       },
  //       tag: ["depo"],
  //       name: "",
  //       description: "",
  //       originiatedBy: {
  //         id: "", //checklist value id
  //         labels: ["CheckListValue"],
  //       },
  //       templatedBy: ["MaterialRequest001"],
  //       requestedSpareOf: [
  //         {
  //           id: "", // type id of related the spare part
  //           materialId: [
  //             {
  //               id: "", // spare part id
  //               properties: {
  //                 count: 3000, // spare part total amount (count)
  //               },
  //             },
  //           ],
  //           amount: "12", // spare part requested amount
  //           label: ["Spare"],
  //         },
  //       ],
  //     },
  //   },
  // });

  const [subTaskMaterialRequestForResourceMutation, { data, loading: resourceRequestLoading, error }] =
    useSubTaskMaterialRequestForResourceMutation({});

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
          superSet: "Resource" as SuperSet,
          searchString: searchKey.current,
        },
      },
    })
      .then((res) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error) => {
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

  const newTypeData = (res: GetTypesForMaterialRequestQuery) => {
    console.log("res333", res);

    if (!res?.types?.length) return [];

    let types = res?.types.map((type) => {
      let totalAmount = 0;
      if (type?.materials?.length ?? 0 > 0) {
        type?.materials?.map((material) => {
          totalAmount = material?.properties?.count ?? 0;
        });
      }
      return { ...type, totalCount: totalAmount };
    });
    return types;
  };

  const memorizedNewTypeData = useMemo(() => (typeData ? newTypeData(typeData) : []), [typeData, searchKey]);

  useEffect(() => {
    resourceData?.map((item: IResourceData) => {
      if (item?.resource && item?.amount && item?.amount > 0) {
        setButtonDisabled(false);
      } else {
        setButtonDisabled(true);
      }
    });
  }, [resourceData]);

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
  const [
    resourceRequestAdditionalServiceTaskMutation,
    { data: resourceRequestData, loading: ResourceLoading, error: resourceRequestError },
  ] = useResource_Request_Additional_Service_TaskMutation({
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
          requestedResourcesOf: [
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
  const onSubmit = async (data: any) => {
    const newReqMaterial = resourceData.map((material: any) => {
      console.log("material", material);

      return {
        id: material?.resource?.id.toString(),
        label: ["Type"], // or another appropriate label if needed
        amount: parseFloat(material?.amount), // Ensure amount is a float
        materialInput: {
          id: material?.resource?.materials?.[0]?.id.toString(),
          label: ["Resource"], // or another appropriate label if needed
        },
      };
    });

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
        requestedResourcesOf: newReqMaterial,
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
    await resourceRequestAdditionalServiceTaskMutation({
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
        setResourceRequestDialogShow(false);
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

  const numberBoxTemplateTotal = (rowData: IResourceData, label: string, disabled: boolean) => {
    const rowDataIndex = resourceData?.findIndex((row: IResourceData) => row?.id === rowData?.id);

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
                  value={value?.toString()}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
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

  const numberBoxTemplateAmount = (rowData: IResourceData, label: string, disabled: boolean, min?: number) => {
    const rowDataIndex = resourceData?.findIndex((row: IResourceData) => row?.id === rowData?.id);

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
                  value={value?.toString()}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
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

  const textBoxTemplate = (rowData: IResourceData, label: string, disabled: boolean) => {
    const rowDataIndex = resourceData?.findIndex((row: IResourceData) => row?.id === rowData?.id);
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
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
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

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await (e.target as HTMLInputElement).value;
      searchKey.current = _searchKey;
      handleFetchTypes();
    }
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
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

  const dropdownTemplate = (rowData: IResourceData, label: string) => {
    const rowDataIndex = resourceData.findIndex((row: IResourceData) => row?.id === rowData?.id);

    let value = rowData?.resource;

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

  const cancelTemplate = (rowData: IResourceData) => {
    return (
      <div className="w-3rem flex justify-content-center">
        <Button
          icon="pi pi-minus"
          className="p-button-rounded p-button-secondary "
          onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
            setResourceData(resourceData.filter((row: IResourceData) => row.id !== rowData.id));
            e.preventDefault();
          }}
        />
      </div>
    );
  };

  const handleInputChange = (rowDataIndex: number, newValue: any, label?: string) => {
    console.log("rowDataIndex", rowDataIndex);
    console.log("newValue", newValue);
    console.log("label", label);

    const updatedRowData: IResourceData[] = [...resourceData];
    if (label === "amount") {
      updatedRowData[rowDataIndex].amount = newValue;
    } else if (label === "resource") {
      updatedRowData[rowDataIndex].resource = newValue;
      updatedRowData[rowDataIndex].unit = newValue?.measurementUnit.properties.name;
      updatedRowData[rowDataIndex].totalCount = newValue?.totalCount;
    }
    console.log("updatedRowData", updatedRowData);

    setResourceData(updatedRowData);
  };

  const columnnGroups = () => {
    return [
      <Column
        className="w-9rem"
        header={t("Materials List")}
        body={(materialData: IResourceData) => {
          return dropdownTemplate(materialData, "resource");
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Warehouse Amount")}
        body={(materialData: IResourceData) => {
          return numberBoxTemplateTotal(materialData, "totalCount", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Unit")}
        body={(materialData: IResourceData) => {
          return textBoxTemplate(materialData, "unit", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Amount")}
        body={(materialData: IResourceData) => {
          return numberBoxTemplateAmount(materialData, "amount", false, 1);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Cancel")}
        body={(materialData: IResourceData) => {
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
      show={resourceRequestDialogShow}
      setShow={setResourceRequestDialogShow}
      title={t("Request Resource for The Checklist")}
      dialogStyle={{ width: "auto" }}
      handleSubmit={() => {
        setSubmitted(true);
      }}
      submitButtonDisabled={buttonDisabled}
      submitButtonLoading={ResourceLoading}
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
        <DataTable value={resourceData} tableStyle={{ width: "25rem" }}>
          {children}
          {columns()}
        </DataTable>
        <div style={{ textAlign: "right" }}>{getFormErrorMessage()}</div>

        <div className="flex justify-content-between">
          <Button
            icon="pi pi-plus"
            className="p-button-rounded p-button-success mr-2 ml-4 mt-4"
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              setRowCount(rowCount + 1);
              setResourceData([...resourceData, { id: rowCount + 1 }]);
              e.preventDefault();
            }}
            title={"Add"}
          />
        </div>
      </form>
    </SignumGeneralDialog>
  );
};
