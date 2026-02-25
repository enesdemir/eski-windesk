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

import { useAppSelector } from "@/app/hook";
import { useGetTypesForMaterialRequestLazyQuery } from "@/graphql/queries/asset/type.queries.hooks";
import { OrderBy, SuperSet } from "@/graphql/types/asset.types";
import useToast from "@/hooks/useToast";
import WorkSpaceService from "@/services/workspace";
import { useMaterial_Request_Fault_TaskMutation } from "@/graphql/mutations/workorder/createFaultTask.mutation.hooks";
import { useWarehousesLazyQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";
import { useSparesLazyQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import { DataScroller } from 'primereact/datascroller';
import { OverlayPanel } from 'primereact/overlaypanel';


interface Params {
  children?: React.ReactNode;
  task?: any;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  submitted: boolean;
  setSubmitted: React.Dispatch<React.SetStateAction<boolean>>;
  setButtonDisabled: React.Dispatch<React.SetStateAction<boolean>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

export const MaterialRequestTable = ({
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
  const [defaultWorkSpaceId, setDefaultWorkSpaceId] = useState<string>("");
  const auth = useAppSelector((state: any) => state.auth);
  const searchKey = useRef<string>("");
  const [allTypes, setAllTypes] = useState<any[]>([]);
  const [typesPage, setTypesPage] = useState(1);
  const [hasMoreTypes, setHasMoreTypes] = useState(true);
  const overlayRefs = useRef<{ [key: number]: OverlayPanel | null }>({});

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

  const [fetchWarehouse, { data: wareHouseData, loading: warehouseLoading }] = useWarehousesLazyQuery();
  const [fetchSpare, { data: spareData, loading: spareLoading }] = useSparesLazyQuery();

  const handleFetchTypes = (page: number = 1, append: boolean = false) => {
    fetchTypes({
      variables: {
        options: {
          page: page.toString(),
          limit: "10",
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
        const newTypes = res?.data?.types || [];
        if (append) {
          setAllTypes((prev) => [...prev, ...newTypes]);
        } else {
          setAllTypes(newTypes);
        }
        setTypesPage(page);
        setHasMoreTypes(newTypes.length === 10);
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
    handleFetchTypes(1, false);
    fetchWarehouse({
      variables: {
        where: {
          isDeleted: false,
        },
        assetsWhere2: {
          type: "spare",
          isDeleted: false,
        },
      },
    });
    fetchSpare({
      variables: {
        where: {
          isDeleted: false,
        },
      },
    });
  }, []);

  const calculateWarehouseTotalForType = (type: any) => {
    let totalAmount = 0;
    if (type.materials.length > 0) {
      type?.materials.forEach((material: any) => {
        const materialId = material?.id;
        const matchedSpare = spareData?.assetSpares?.find((spare: any) => spare.id.toString() === materialId);
        if (matchedSpare?.key && wareHouseData?.warehouses && wareHouseData?.warehouses.length > 0) {
          wareHouseData?.warehouses?.forEach((warehouse: any) => {
            warehouse?.Assets?.forEach((asset: any) => {
              if (asset.referenceId === matchedSpare.key) {
                totalAmount += asset.amount || 0;
              }
            });
          });
        } else {
          totalAmount = material.properties.count;
        }
      });
    }
    return totalAmount;
  };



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
        originiatedBy: task.id.toString(),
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

  const filterTemplate = () => {
    return (
      <span className="p-input-icon-left" style={{ width: "100%" }}>
        <i className="pi pi-search" />
        <InputText
          style={{ width: "100%" }}
          onKeyDown={async (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") {
              e.preventDefault();
              searchKey.current = (e.target as HTMLInputElement).value;
              setTypesPage(1);
              handleFetchTypes(1, false);
            }
          }}
          onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
            const newSearchTerm = e.target.value;
            if (newSearchTerm === "") {
              searchKey.current = "";
              setTypesPage(1);
              handleFetchTypes(1, false);
            }
          }}
          placeholder={t("Search")}
        />
      </span>
    );
  };

  const dropdownTemplate = (rowData: any, columnIdentifier: string) => {
    const rowDataIndex = materialData.findIndex((row: any) => row?.id === rowData?.id);
    const currentValue = materialData[rowDataIndex]?.sparePart;

    const itemTemplate = (item: any) => {
      return (
        <button
          type="button"
          className="p-2 cursor-pointer hover:surface-100 w-full text-left border-none bg-transparent"
          style={{ display: "block" }}
          onClick={() => {
            const updatedRowData = [...materialData];
            updatedRowData[rowDataIndex].sparePart = item;
            updatedRowData[rowDataIndex].unit = item?.measurementUnit?.properties?.name;
            updatedRowData[rowDataIndex].totalCount = calculateWarehouseTotalForType(item);
            setMaterialData(updatedRowData);
            overlayRefs.current[rowData.id]?.hide();
          }}
        >
          <div>{item?.properties?.name}</div>
        </button>
      );
    };

    const loadMore = () => {
      if (hasMoreTypes && !typeLoading) {
        handleFetchTypes(typesPage + 1, true);
      }
    };

    return (
      <div style={{ position: "relative", width: "100%" }}>
        <InputText
          value={currentValue?.properties?.name || ""}
          placeholder={t("Select material")}
          style={{ width: "26rem", cursor: "pointer" }}
          readOnly
          onClick={(e) => overlayRefs.current[rowData.id]?.toggle(e)}
        />
        <OverlayPanel
          ref={(el) => (overlayRefs.current[rowData.id] = el)}
          showCloseIcon
          className="material-overlay-panel"
          style={{ width: "450px", maxWidth: "90vw" }}
          appendTo={document.body}
          onShow={() => {
            if (allTypes.length === 0) {
              handleFetchTypes(1, false);
            }
          }}
        >
          <div className="mb-2">
            {filterTemplate()}
          </div>
          <div style={{ maxHeight: "300px", overflowY: "auto", overflowX: "hidden" }}>
            {allTypes.map((item: any) => itemTemplate(item))}
          </div>
          {hasMoreTypes && (
            <div className="text-center pt-2 border-top-1 surface-border">
              <Button
                type="button"
                label={typeLoading ? t("Loading...") : t("Load More")}
                icon={typeLoading ? "pi pi-spin pi-spinner" : "pi pi-chevron-down"}
                onClick={loadMore}
                className="p-button-text p-button-sm"
                disabled={typeLoading}
              />
            </div>
          )}
        </OverlayPanel>
      </div>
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
      // Seçilen type için warehouse toplamını hesapla
      updatedRowData[rowDataIndex].totalCount = calculateWarehouseTotalForType(newValue);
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
            title={"Add New State"}
          />
        </div>
      </form>
    </div>
  );
};
