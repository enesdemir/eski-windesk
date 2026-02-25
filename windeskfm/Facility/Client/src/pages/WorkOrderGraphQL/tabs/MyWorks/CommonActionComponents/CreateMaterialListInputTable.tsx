import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "../../../../../hooks/useToast";
import TaskService from "../../../../../services/tasks";
import { useGetSparePartsWithWarehousesLazyQuery } from "@/graphql/queries/asset/spareMain.queries.general.hooks";
import { useWareHousesbyIDsLazyQuery } from "@/graphql/queries/facility/wareHouseMaterial.queries.general.hooks";
import {
  useGetResourcesLazyQuery,
  useGetResourcesWithWarehousesLazyQuery,
} from "@/graphql/queries/asset/resourceMain.queries.general.hooks";
import { ComponentType } from "@/pages/WorkOrderGraphQL/components/OpenWorkOrder";
import { useWarehousesLazyQuery } from "@/graphql/queries/warehouse/warehouse.queries.general.hooks";
import { useResourcesLazyQuery } from "@/graphql/queries/asset/resource.queries.general.hooks";
import { useSparesLazyQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import { useWarehouseOperationMutation } from "@/graphql/mutations/warehouse/warehouseOperation.mutation.hooks";

interface Params {
  children?: React.ReactNode;
  task?: any;
  setShow: React.Dispatch<React.SetStateAction<boolean>>;
  submitted: boolean;
  setSubmitted: React.Dispatch<React.SetStateAction<boolean>>;
  setButtonDisabled: React.Dispatch<React.SetStateAction<boolean>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  deliveryComponents: any;
}
export const CreateMaterialListInputTable = ({
  children,
  task,
  setShow,
  setSubmitted,
  submitted,
  setButtonDisabled,
  setLoading,
  deliveryComponents,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const language = localStorage.getItem("i18nextLng")?.toString();

  const [data, setData] = useState<any>([
    {
      id: 1,
    },
  ]);

  const schema = yup.object({
    // amount: yup.number().required(),
  });

  const form = useForm({
    defaultValues: {
      ...data,
    },

    resolver: yupResolver(schema),
  });

  const { handleSubmit } = form;

  const [getSparesInfo, { data: getSparesInfoData, loading: getSparesInfoLoading, error: getSparesInfoError }] =
    useGetSparePartsWithWarehousesLazyQuery({
      variables: {
        where: {
          isDeleted: false,
          id_IN: [], //spare parts ids array
        },
        measurementUnitByMeasurementUnitsConnectionWhere2: {
          node: {
            language: language,
          },
        },
        storedInFacilityStructuresConnectionWhere2: {
          edge: {
            isDeleted: false,
          },
          node: {
            isDeleted: false,
          },
        },
      },
    });

  const [getResourcesInfo, { data: getResourcesData, loading: getResourcesLoading, error: getResourcesError }] =
    useGetResourcesWithWarehousesLazyQuery({
      variables: {
        where: {
          isDeleted: false,
          id_IN: [],
        },
        measurementUnitByMeasurementUnitsConnectionWhere2: {
          node: {
            language: language,
          },
        },
        storedInFacilityStructuresConnectionWhere2: {
          edge: {
            isDeleted: false,
          },
          node: {
            isDeleted: false,
          },
        },
      },
    });

  const [getWarehousesInfo, { loading: getWarehousesInfoLoading }] = useWareHousesbyIDsLazyQuery({
    variables: {
      where: {
        id_IN: [], //warehouse ids array
        isDeleted: false,
      },
    },
  });
  const [fetchWarehouse, { data: wareHouseData, loading: warehouseLoading }] = useWarehousesLazyQuery();
  const [fetchResource, { data: resourceData, loading: resourceLoading }] = useResourcesLazyQuery();
  const [fetchSpare, { data: spareData, loading: spareLoading }] = useSparesLazyQuery();
  const [warehouseOperationMutation, { loading: warehouseOperationLoading }] = useWarehouseOperationMutation();

  useEffect(() => {
    deliveryComponents?.[0]?.componentType === ComponentType.Spare
      ? mappedSparesWithWarehouses()
      : deliveryComponents?.[0]?.componentType === ComponentType.Resource
        ? mappedResourcesWithWarehouses()
        : console.error("Unknown component type");
  }, [task]);

  useEffect(() => {
    if (submitted) {
      handleSubmit(() => onSubmit(data))();
    }
    setSubmitted(false);
  }, [submitted]);

  useEffect(() => {
    for (const item of data) {
      if (item.deliveryAmount === "") {
        setButtonDisabled(true);
      }

      let deliveryAmount = parseInt(item?.deliveryAmount);
      let requestedAmount = parseInt(item?.amount);

      if (deliveryAmount <= requestedAmount && deliveryAmount > 0) {
        setButtonDisabled(false);
      } else {
        setButtonDisabled(true);
      }
    }
  }, [data]);

  const getSparePartDetails = async (spares: any) => {
    //note 2
    let spareParts: any = [];
    let sparePartIDs = spares?.map((spare: any) => {
      return +spare?.referenceId;
    });

    let params = {
      where: {
        isDeleted: false,
        id_IN: sparePartIDs,
      },
      measurementUnitByMeasurementUnitsConnectionWhere2: {
        node: {
          language: language,
        },
      },
    };
    await getSparesInfo({ variables: params })
      .then((res) => {
        spareParts = res.data?.assetSpares?.map((spare: any) => {
          return {
            requestedPart: spare?.name,
            id: spare?.id,
            key: spare?.id, //to prevent unique key warning
            unit: spare?.assetType?.[0]?.measurementUnitByMeasurementUnitsConnection?.edges?.[0]?.node?.name,
            description: spare?.description,
            warehouses: spare?.storedInFacilityStructuresConnection?.edges,
            // amount: spare?.amount, //note add
          };
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return spareParts || [];
  };

  const getResourceDetails = async (resources: any) => {
    let resourceParts: any = [];
    let resourceIDs = resources?.map((resource: any) => {
      return +resource?.referenceId;
    });

    let params = {
      where: {
        isDeleted: false,
        id_IN: resourceIDs,
      },
      measurementUnitByMeasurementUnitsConnectionWhere2: {
        node: {
          language: language,
        },
      },
    };
    await getResourcesInfo({ variables: params })
      .then((res) => {
        resourceParts = res.data?.resources?.map((resource: any) => {
          return {
            requestedPart: resource?.name,
            id: resource?.id,
            key: resource?.id, //to prevent unique key warning
            unit: resource?.assetType?.[0]?.measurementUnitByMeasurementUnitsConnection?.edges?.[0]?.node?.name,
            description: resource?.description,
            warehouses: resource?.storedInFacilityStructuresConnection?.edges,
          };
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return resourceParts || [];
  };

  const mappedSpareParts = async (requestedSpares: any) => {
    let sparesWithWarehouses = await getSparePartDetails(requestedSpares);

    // Mapping over sparesWithWarehouses to add the amount from requestedSpares
    const mappedSpares = sparesWithWarehouses.map((spare: any) => {
      // Find the corresponding requested spare
      const matchingSpare = requestedSpares.find((requested: any) => requested.referenceId == spare.id);

      // Add the amount to the spare part object
      return {
        ...spare,
        amount: matchingSpare ? matchingSpare.amount : null, // Add amount or null if not found
      };
    });

    return mappedSpares;
  };

  const mappedResources = async (requestedSResources: any) => {
    let resourcesWithWarehouses = await getResourceDetails(requestedSResources);

    const mappedResources = resourcesWithWarehouses.map((resource: any) => {
      const matchingResource = requestedSResources.find((requested: any) => requested.referenceId == resource.id);

      return {
        ...resource,
        amount: matchingResource ? matchingResource.amount : null,
      };
    });

    return mappedResources;
  };

  const getSpareWarehouses_old = async (spare: any) => {
    let warehouses: any = [];
    let spareWarehouseIDs = spare?.warehouses?.map((warehouse: any) => {
      return +warehouse?.node?.referenceId;
    });

    let params = {
      where: {
        isDeleted: false,
        id_IN: spareWarehouseIDs,
      },
    };
    await getWarehousesInfo({ variables: params })
      .then((res) => {
        warehouses = res?.data?.wareHouses;
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        console.error("ERROR", err);
      });

    return warehouses || [];
  };

  const getSpareWarehouses = async (spare: any) => {
    let warehouses: any = [];

    await fetchSpare({
      variables: {
        where: {
          isDeleted: false,
          id_IN: spare.id || "",
        },
      },
    }).then(async (spareData) => {
      const spareWarehouseReferenceIDs = spareData?.data?.assetSpares?.[0]?.key?.toString() || "";
      await fetchWarehouse({
        variables: {
          where: {
            isDeleted: false,
            Assets_SOME: {
              referenceId: spareWarehouseReferenceIDs,
            },
          },
        },
      })
        .then((res) => {
          // Her warehouse objesine spareReferenceId ekle
          warehouses =
            res?.data?.warehouses?.map((wh: any) => ({
              ...wh,
              spareReferenceId: spareWarehouseReferenceIDs,
            })) || [];
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          console.error("ERROR", err);
        });
    });

    return warehouses || [];
  };

  const getResourceWarehouses = async (resource: any) => {
    let warehouses: any = [];

    await fetchResource({
      variables: {
        resourcesWhere2: {
          isDeleted: false,
          id_IN: resource.id || "",
        },
      },
    }).then(async (resourceData) => {
      const resourceWarehouseReferenceIDs = resourceData?.data?.resources?.[0]?.key?.toString() || "";
      await fetchWarehouse({
        variables: {
          where: {
            isDeleted: false,
            Assets_SOME: {
              referenceId: resourceWarehouseReferenceIDs,
            },
          },
        },
      })
        .then((res) => {
          warehouses =
            res?.data?.warehouses?.map((wh: any) => ({
              ...wh,
              resourceReferenceId: resourceWarehouseReferenceIDs,
            })) || [];
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          console.error("ERROR", err);
        });
    });

    return warehouses || [];
  };

  const mappedSparesWithWarehouses = async () => {
    let detailedSpares = await mappedSpareParts(deliveryComponents);

    let sparesWithRealWarehouses = await Promise.all(
      detailedSpares.map(async (spare: any) => {
        let realWarehouses = await getSpareWarehouses(spare);
        // let matchedWarehouses = spare?.warehouses?.map((warehouse: any) => {
        //   let realWarehouse = realWarehouses.find(
        //     (realWarehouse: any) => realWarehouse?.id === +warehouse?.node?.referenceId,
        //   );
        //   return {
        //     totalAmount: warehouse?.amount,
        //     reserved: warehouse?.reserved,
        //     ...realWarehouse,
        //   };
        // });

        let matchedWarehouses = realWarehouses
          ?.map((warehouse: any) => {
            const matchingAssets = warehouse?.Assets?.filter(
              (asset: any) => asset?.referenceId === warehouse?.spareReferenceId && !asset?.isDeleted,
            );

            if (!matchingAssets || matchingAssets.length === 0) return null;

            const totalAmount = matchingAssets?.reduce((sum: number, asset: any) => sum + (asset?.amount || 0), 0);

            return {
              ...warehouse,
              totalAmount: totalAmount,
              reserved: 0,
              matchingAssets: matchingAssets,
              matchingAsset: matchingAssets?.[0],
            };
          })
          ?.filter((warehouse: any) => warehouse !== null);

        return {
          ...spare,
          warehouse: matchedWarehouses?.[0],
          warehouses: matchedWarehouses || [],
          selectedAsset: matchedWarehouses?.[0]?.matchingAssets?.[0] || null,
        };
      }),
    );

    if (sparesWithRealWarehouses) {
      setData([...sparesWithRealWarehouses]);
    }

    return sparesWithRealWarehouses;
  };

  const mappedResourcesWithWarehouses = async () => {
    let detailedResources = await mappedResources(deliveryComponents);

    let resourcesWithRealWarehouses = await Promise.all(
      detailedResources.map(async (resource: any) => {
        let realWarehouses = await getResourceWarehouses(resource);

        let matchedWarehouses = realWarehouses
          ?.map((warehouse: any) => {
            const matchingAssets = warehouse?.Assets?.filter(
              (asset: any) => asset?.referenceId === warehouse?.resourceReferenceId && !asset?.isDeleted,
            );

            if (!matchingAssets || matchingAssets.length === 0) return null;

            const totalAmount = matchingAssets?.reduce((sum: number, asset: any) => sum + (asset?.amount || 0), 0);

            return {
              ...warehouse,
              totalAmount: totalAmount,
              reserved: 0,
              matchingAssets: matchingAssets,
              matchingAsset: matchingAssets?.[0],
            };
          })
          ?.filter((warehouse: any) => warehouse !== null);

        return {
          ...resource,
          warehouse: matchedWarehouses?.[0],
          warehouses: matchedWarehouses || [],
          selectedAsset: matchedWarehouses?.[0]?.matchingAssets?.[0] || null,
        };
      }),
    );

    if (resourcesWithRealWarehouses) {
      setData([...resourcesWithRealWarehouses]);
    }

    return resourcesWithRealWarehouses;
  };

  const onSubmit = async (data: any) => {
    const newSpare = data?.map((requestedItem: any) => {
      return {
        id: requestedItem?.id?.toString(),
        amount: requestedItem?.deliveryAmount,
        wareHouseId: requestedItem?.warehouse?.id?.toString(),
      };
    });

    let spareNode = {
      label: ["Task"],
      identifier: task?.id?.toString(),
      variableName:
        deliveryComponents?.[0]?.componentType === ComponentType.Spare
          ? "deliveredSpareOf"
          : deliveryComponents?.[0]?.componentType === ComponentType.Resource
            ? "deliveredResourcesOf"
            : "",
      value: newSpare,
    };

    // Seçilen asset'lerin bilgilerini kullan (LOT ve expireDate)
    const assets = data?.map((requestedItem: any) => {
      const warehouse = requestedItem?.warehouse;
      // Kullanıcının seçtiği asset veya ilk asset
      const selectedAsset = requestedItem?.selectedAsset || warehouse?.matchingAssets?.[0];

      return {
        assetKey: warehouse?.spareReferenceId || warehouse?.resourceReferenceId,
        assetType: deliveryComponents?.[0]?.componentType === ComponentType.Spare ? "spare" : "resource",
        quantity: parseInt(requestedItem?.deliveryAmount),
        LOT: selectedAsset?.LOT || null,
        expireDate: selectedAsset?.expireDate || null,
      };
    });

    setLoading(true);

    try {
      await warehouseOperationMutation({
        variables: {
          input: {
            operationType: "OUT",
            warehouseUid: data?.[0]?.warehouse?.uid,
            documentNo: task?.taskNo || task?.id?.toString(),
            deliveryReason: "assignment",
            assets: assets,
            deliveredByReferenceId: task?.requestedBy?.referenceId || null,
          },
        },
      });

      //await TaskService.addNodeToTask([spareNode]);

      toast?.current?.show({
        severity: "success",
        summary: t("Successful"),
        detail: t("Materials saved successfully"),
        life: 3000,
      });
      setLoading(false);
      setShow(false);
    } catch (err: any) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: err?.response ? err?.response?.data?.message : err?.message,
        life: 3000,
      });
      setLoading(false);
    }
  };

  const numberBoxTemplateTotal = (rowData: any, label: string, disabled: boolean) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    let value = "amount";

    if (label === "totalAmount") {
      const netAmount = rowData?.warehouse?.totalAmount - rowData?.warehouse?.reserved;
      value = netAmount.toString();
    }

    if (label === "amount") {
      value = rowData?.amount;
    }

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
                  value={+value <= 0 ? "0" : value}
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

    const value = rowData?.deliveryAmount ?? "";

    return (
      <Controller
        name={label}
        control={form.control}
        rules={{ max: { value: max, message: t("Delivery amount can not be greater than total amount.") }, min: min }}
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

    const value = label === "unit" ? rowData?.unit : rowData?.requestedPart;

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
  const dropdownWarehouseTemplate = (rowData: any, label: string) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    const value = rowData?.warehouse;

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => (
          <Dropdown
            id={label}
            value={value}
            optionLabel="name"
            options={rowData?.warehouses}
            focusInputRef={field.ref}
            onChange={(e) => {
              field.onChange(e.value);
              handleInputChange(rowDataIndex, e?.target?.value, label);
            }}
            className="w-15rem"
            emptyMessage={t("No Data Found")}
          />
        )}
      />
    );
  };

  // LOT/ExpireDate dropdown template
  const dropdownAssetTemplate = (rowData: any, label: string) => {
    const rowDataIndex = data?.findIndex((row: any) => row?.id === rowData?.id);

    // Warehouse'daki matching assets'leri option olarak hazırla
    const assetOptions =
      rowData?.warehouse?.matchingAssets?.map((asset: any, index: number) => ({
        ...asset,
        displayLabel: `${asset?.LOT || "No LOT"} - ${asset?.expireDate ? new Date(asset.expireDate).toLocaleDateString() : "No Expire"}`,
        optionIndex: index,
      })) || [];

    // Selected asset'i options içinden bul (reference matching için)
    const selectedValue =
      assetOptions?.find(
        (opt: any) =>
          opt?.LOT === rowData?.selectedAsset?.LOT && opt?.expireDate === rowData?.selectedAsset?.expireDate,
      ) || assetOptions?.[0];

    return (
      <Controller
        name={label}
        control={form.control}
        render={({ field }) => (
          <Dropdown
            id={label}
            value={selectedValue}
            optionLabel="displayLabel"
            options={assetOptions}
            focusInputRef={field.ref}
            onChange={(e) => {
              field.onChange(e.value);
              handleInputChange(rowDataIndex, e?.target?.value, label);
            }}
            className="w-15rem"
            emptyMessage={t("No Data Found")}
            placeholder={t("Select LOT")}
          />
        )}
      />
    );
  };

  // Seçilen asset'in amount'unu gösteren template
  const assetAmountTemplate = (rowData: any) => {
    const amount = rowData?.selectedAsset?.amount ?? rowData?.warehouse?.matchingAssets?.[0]?.amount ?? 0;
    return <InputText value={amount <= 0 ? "0" : amount.toString()} type="number" className="w-7rem" disabled={true} />;
  };

  const cancelTemplate = (rowData: any) => {
    return (
      <div className="w-3rem flex justify-content-center">
        <Button
          icon="pi pi-minus"
          className="p-button-rounded p-button-secondary "
          onClick={() => {
            setData(data?.filter((row: any) => row.id !== rowData.id));
          }}
        />
      </div>
    );
  };

  const handleInputChange = (rowDataIndex: any, newValue: any, label?: string) => {
    const updatedRowData = [...data];

    if (label === "deliveryAmount") {
      updatedRowData[rowDataIndex].deliveryAmount = newValue;
    } else if (label === "requestedPart") {
      updatedRowData[rowDataIndex].requestedPart = newValue;
      updatedRowData[rowDataIndex].unit = newValue?.measurementUnit;
      updatedRowData[rowDataIndex].totalCount = newValue?.count;
      updatedRowData[rowDataIndex].totalAmount = newValue?.totalAmount;
    } else if (label === "unit") {
      updatedRowData[rowDataIndex].unit = newValue;
    } else if (label === "warehouse") {
      updatedRowData[rowDataIndex].warehouse = newValue;
      updatedRowData[rowDataIndex].totalAmount = newValue?.totalAmount;
      // Warehouse değiştiğinde selectedAsset'i ilk asset olarak ayarla
      updatedRowData[rowDataIndex].selectedAsset = newValue?.matchingAssets?.[0] || null;
    } else if (label === "selectedAsset") {
      updatedRowData[rowDataIndex].selectedAsset = newValue;
    }
    setData(updatedRowData);
  };

  const columnnGroups = () => {
    return [
      <Column
        className="w-9rem"
        header={t("Materials List")}
        body={(data: any) => {
          return textBoxTemplate(data, "requestedPart", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Warehouse")}
        body={(data: any) => {
          return dropdownWarehouseTemplate(data, "warehouse");
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Warehouse Amount")}
        body={(data: any) => {
          return numberBoxTemplateTotal(data, "totalAmount", true);
        }}
      ></Column>,
      <Column
        className="w-12rem"
        header={t("LOT / Expire Date")}
        body={(data: any) => {
          return dropdownAssetTemplate(data, "selectedAsset");
        }}
      ></Column>,
      <Column
        className="w-7rem"
        header={t("Stock")}
        body={(data: any) => {
          return assetAmountTemplate(data);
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
        header={t("Requested Amount")}
        body={(data: any) => {
          return numberBoxTemplateTotal(data, "amount", true);
        }}
      ></Column>,
      <Column
        className="w-9rem"
        header={t("Delivery Amount")}
        body={(data: any) => {
          return numberBoxTemplateAmount(data, "deliveryAmount", false, data?.deliveryAmount, 1);
        }}
      ></Column>,
      // <Column
      //   className="w-9rem"
      //   header={t("Cancel")}
      //   body={(data: any) => {
      //     return cancelTemplate(data);
      //   }}
      // ></Column>,
    ];
  };

  const columns = () => {
    return columnnGroups().map((col, i) => col);
  };

  return (
    <div>
      <form>
        <DataTable
          value={data}
          tableStyle={{ width: "25rem" }}
          loading={
            getSparesInfoLoading ||
            getWarehousesInfoLoading ||
            warehouseLoading ||
            spareLoading ||
            resourceLoading ||
            warehouseOperationLoading
          }
        >
          {children}
          {columns()}
        </DataTable>
      </form>
    </div>
  );
};
