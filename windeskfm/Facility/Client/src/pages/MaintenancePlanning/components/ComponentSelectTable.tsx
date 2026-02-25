import { Button } from "primereact/button";
import { Column, ColumnBodyOptions } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dropdown } from "primereact/dropdown";
import { ProgressSpinner } from "primereact/progressspinner";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { useTypesComponentsLazyQuery } from "../../../graphql/queries/asset/componentsByTypes.queries.general.hooks";
import useToast from "../../../hooks/useToast";
import WorkspaceResourcesService from "../../../services/workspaceResources";
import CustomTaskLocation from "../../WorkSpaces/WorkOrder/Task/components/CustomFields/CustomTaskLocation/CustomTaskLocation";

type Location = {
  id: string;
  code: string;
  description: string;
  labels: string;
};
interface Params {
  setSelectedComponentData: any;
  selectedComponentData: any;
  removeLocationScope: any;
  resourcesOwner: any;
  defaultWorkSpace: any;
  savedComponentsTypeId?: Number;
  showScopeDialog?: boolean;
}

export const ComponentSelectTable = ({
  setSelectedComponentData,
  selectedComponentData,
  removeLocationScope,
  resourcesOwner,
  defaultWorkSpace,
  savedComponentsTypeId,
  showScopeDialog,
}: Params) => {
  const { t } = useTranslation(["common"]);
  const [selectedLocation, setSelectedLocation] = useState<Location | undefined>(undefined);
  const [data, setData] = useState<any>(); //todo ask to yagmur

  const [componentsData, setComponentsData] = useState<any>();
  const { toast } = useToast();
  const [loading, setLoading] = useState<boolean>(false);
  const [typesData, setTypesData] = useState([]);
  const [selectedType, setSelectedType] = useState<any>(null);
  const [selectedTypeID, setSelectedTypeID] = useState<any>(null);
  const [selectedLocationLabel, setSelectedLocationLabel] = useState<any>("");

  const {
    formState: { errors },
    control,
  } = useForm({});

  useEffect(() => {
    getWorkspaceTypes();
  }, []);

  useEffect(() => {
    if (selectedComponentData?.length > 0) {
      setSelectedTypeID(selectedComponentData[0]?.typeId);
      getComponents(); //refetch components for selected scope components data and match them in the scope selection table
    }
  }, []);

  const getWorkspaceTypes = async () => {
    setLoading(true);

    await WorkspaceResourcesService.getWorkspaceTypes(
      resourcesOwner || "WorkSpace",
      {
        page: 1,
        limit: 1000,
      },
      defaultWorkSpace?.id.toString(),
    )
      .then((res) => {
        let typesFilterComponent = res?.data?.nodeResources.filter((item: any) => {
          return item?.properties?.superSet === "Component";
        });

        let types = typesFilterComponent?.map((type: any) => {
          return {
            ...type?.properties,
            id: type?.identity?.low,
          };
        });

        setTypesData(types);
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        setLoading(false);
      });
  };

  const [getComponentsOfTypes, { refetch: refetchComps }] = useTypesComponentsLazyQuery({
    variables: {
      where: {
        id: selectedTypeID,
      },
      ...(selectedLocation
        ? {
          componentsWhere2: {
            locatedInFacilityStructures_SOME: {
              referenceId: selectedLocation.id,
            },
          },
        }
        : {}),
    },
  });

  const removeSelectedComponentTemplate = (rowData: any, column: any, label: string, options?: any) => {
    const field = column?.field;
    return (
      <div style={{ display: "flex" }}>
        <div className="col-9 p-0" style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontWeight: "bold" }}>{rowData.tagNumber}</span>
          <span>{rowData.name}</span>
        </div>
        <div className="col-3 p-0 text-right">
          <span
            className="p-chip-remove-icon pi pi-times-circle cursor-pointer"
            style={{ color: "red" }}
            onClick={() => {
              removeLocationScope(rowData?.id);
            }}
          >
            {" "}
          </span>
        </div>
      </div>
    );
  };

  const getComponents = async () => {
    setLoading(true); // Loading başlat
    refetchComps();
    try {
      await getWorkspaceTypes()
        .then((workspaceTypes) => {
          getComponentsOfTypes()
            .then((res) => {
              console.log("res?.data?.types[0].components?", res?.data?.types[0].components);
              let mappedComoponents = res?.data?.types[0].components?.map((component: any) => {
                delete component?.__typename;
                return {
                  ...component,
                  typeId: res?.data?.types[0]?.id,
                };
              });
              mappedComoponents = mappedComoponents?.map((component: any) => ({
                ...component,
                componentDesciption: component?.description,
                locationName: component?.locatedInFacilityStructures[0]?.name,
              }));
              setComponentsData(mappedComoponents);
              setSelectedLocation(selectedLocation);
            })
            .catch(() => { });
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          console.error("Error");
        });
    } catch (error) {
      console.error("Error occurred:", error);
    } finally {
      setLoading(false); // Loading durdur
    }
  };

  const header = (
    <div style={{ display: "flex" }}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <label htmlFor="types" style={{ marginRight: "0.5rem" }}>
          {t("Types")}
        </label>
        <Dropdown
          id="types"
          value={selectedType}
          onChange={(e) => {
            if (e.value !== selectedType) {
              setSelectedType(e.value);
              setSelectedTypeID(e.value?.id);
            }
          }}
          defaultValue={selectedType}
          options={typesData}
          optionLabel="name"
          placeholder={t("Select Type")}
          className="w-full md:w-14rem sm:w-14rem required"
          emptyMessage={t("Type for Workspace Couldn't Be Found")}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", marginLeft: "2rem" }}>
        <label htmlFor="location" style={{ marginRight: "0.5rem" }}>
          {t("Location")}
        </label>
        <CustomTaskLocation
          setSelectedLocationLabel={setSelectedLocationLabel}
          name="structure"
          placeholder={selectedLocationLabel ? selectedLocationLabel : t("Select Location")}
          control={control}
          errors={errors}
          data={data?.requestedSpaces}
          setSelectedSpace={setSelectedLocation}
          className="text-sm font-medium line-height-1"
          onlySpace={true}
        />
      </div>
      <div>
        {selectedType ? (
          <Button className="ml-4" onClick={getComponents}>
            {t("Search")}
          </Button>
        ) : (
          <Button className="ml-4 " disabled onClick={getComponents}>
            {t("Search")}
          </Button>
        )}
      </div>
    </div>
  );
  console.info("selectedComponentData", componentsData);
  return (
    <div className="col-12">
      <div className="card">
        <div className="grid">
          <div className="col-9">
            {loading ? (
              <ProgressSpinner />
            ) : (
              <DataTable
                value={selectedType || selectedComponentData ? componentsData : []}
                tableStyle={{ minWidth: "50rem" }}
                showGridlines
                selectionMode={"multiple"}
                selection={selectedComponentData}
                onSelectionChange={(e) => {
                  setSelectedComponentData(e?.value);
                }}
                dataKey={selectedComponentData.id}
                emptyMessage={t("Components Not Found")}
                header={header}
              >
                <Column selectionMode="multiple" headerStyle={{ width: "3rem" }}></Column>
                <Column field="tagNumber" header={t("Tag Number")}></Column>
                <Column field="name" header={t("Component Code")}></Column>
                <Column field="description" header={t("Component Name")}></Column>
                <Column field="description" header={t("Location No")}></Column>
                <Column field="locationName" header={t("Location Name")}></Column>
                <Column field="tag" header={t("Tag")}></Column>
                <Column field="createdAt" header={t("Created At")}></Column>
              </DataTable>
            )}
          </div>
          <div className="col-3">
            <DataTable value={selectedComponentData} showGridlines emptyMessage={t("No Component Select")}>
              <Column
                field="tagNumber"
                header={t("Selected")}
                body={(data: any, options: ColumnBodyOptions) => {
                  return removeSelectedComponentTemplate(data, options.column, "remove");
                }}
              ></Column>

            </DataTable>
          </div>
        </div>
      </div>
    </div>
  );
};
