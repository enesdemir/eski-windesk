import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Column, ColumnBodyOptions } from "primereact/column";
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
import { useGetTypesForMaterialRequestLazyQuery } from "../../../../../../graphql/queries/asset/type.queries.hooks";
import { OrderBy, SuperSet } from "../../../../../../graphql/types/asset.types";
import useToast from "../../../../../../hooks/useToast";
import TaskService from "../../../../../../services/tasks";
import { TaskType } from "@/Enums/Workorder/workorder.enum";
import { useResource_Request_Additional_Service_TaskMutation } from "@/graphql/mutations/workorder/createAdditionalService.mutation.hooks";
import { useWarehousesLazyQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";
import { useResourcesLazyQuery } from "@/graphql/queries/asset/resource.queries.general.hooks";

interface Params {
  children?: React.ReactNode;
  task?: any;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  submitted: boolean;
  setSubmitted: React.Dispatch<React.SetStateAction<boolean>>;
  setButtonDisabled: React.Dispatch<React.SetStateAction<boolean>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export const ResourceRequestTable = ({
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
  const [materialData, setMaterialData] = useState<any>([
    {
      id: 1,
    },
  ]);
  const auth = useAppSelector((state: any) => state.auth);
  const searchKey = useRef<string>("");

  const schema = yup.object({
    taskName: yup.string().required(t("This field is required")),
  });

  console.log(materialData, "materialDatamaterialData");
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
  const [fetchWarehouse, { data: wareHouseData, loading: warehouseLoading }] = useWarehousesLazyQuery();
  const [fetchResource, { data: resourceData, loading: resourceLoading }] = useResourcesLazyQuery();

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
    fetchWarehouse({
      variables: {
        where: {
          isDeleted: false,
        },
        assetsWhere2: {
          type: "resource",
          isDeleted: false,
        },
      },
    });
    fetchResource({
      variables: {
        resourcesWhere2: {
          isDeleted: false,
        },
      },
    });
  }, []);

  const newTypeData = (res: any) => {
    if (!res?.types.length) return [];

    let types = res?.types.map((type: any) => {
      let totalAmount = 0;
      if (type?.materials?.length > 0) {
        type?.materials.forEach((material: any) => {
          const materialId = material?.id;
          const matchedResource = resourceData?.resources?.find(
            (resource: any) => resource.id.toString() === materialId,
          );
          if (matchedResource?.key && wareHouseData?.warehouses && wareHouseData?.warehouses.length > 0) {
            wareHouseData?.warehouses?.forEach((warehouse: any) => {
              warehouse?.Assets?.forEach((asset: any) => {
                if (asset.referenceId === matchedResource.key) {
                  totalAmount += asset.amount || 0;
                }
              });
            });
          } else {
            totalAmount = material.properties.count;
          }
          // totalAmount = material.properties.count;
        });
      }

      return { ...type, totalCount: totalAmount };
    });
    return types;
  };

  const memorizedNewTypeData = useMemo(() => newTypeData(typeData), [typeData, searchKey, wareHouseData, resourceData]);

  useEffect(() => {
    materialData?.map((item: any) => {
      if (item?.sparePart && item?.amount && item?.amount > 0) {
        setButtonDisabled(false);
      } else {
        setButtonDisabled(true);
      }
    });
  }, [materialData]);
  const [resourceRequestAdditionalServiceTaskMutation, { data, loading, error }] =
    useResource_Request_Additional_Service_TaskMutation({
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
    const newReqMaterial = materialData.map((material: any) => {
      console.log("material", material);
      return {
        id: material?.sparePart?.id.toString(),
        label: ["Type"], // or another appropriate label if needed
        amount: parseFloat(material?.amount), // Ensure amount is a float
        materialInput: {
          id: material?.sparePart?.materials?.[0]?.id.toString(),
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
        originiatedBy: task.id.toString(),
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
            className="w-26rem required"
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
        header={t("Resource List")}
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
    return columnnGroups().map((col) => col);
  };

  return (
    <div>
      <form>
        <div className="grid">
          <div className="col-12">
            <span className="font-bold required">{t("Subject")}</span>
            <InputText
              autoComplete="off"
              {...register("taskName")}
              style={{ width: "100%" }}
              className="mt-3 required"
            />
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
            title={"Add"}
          />
        </div>
      </form>
    </div>
  );
};
