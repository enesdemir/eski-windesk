import { Column, ColumnBodyOptions } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { ProgressSpinner } from "primereact/progressspinner";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../hooks/useToast";
import WorkspaceResourcesService from "../../../services/workspaceResources";

interface Params {
  setSelectedSystemData: any;
  selectedSystemData: any;
  removeSystemScope: any;
  defaultWorkSpace: any;
  resourcesOwner: any;
}

export const SystemSelectTable = ({
  setSelectedSystemData,
  selectedSystemData,
  removeSystemScope,
  defaultWorkSpace,
  resourcesOwner,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const [systemData, setSystemData] = useState();
  const { toast } = useToast();
  const [loading, setLoading] = useState<boolean>(false);

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 1000,
    page: 0,
    // orderBy: "ASC",
    orderByColumn: ["name"],
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });

  useEffect(() => {
    getSystems();
  }, []);

  const getSystems = async () => {
    setLoading(true);
    await WorkspaceResourcesService.getWorkspaceSystems(
      resourcesOwner || "Project",
      {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: !lazyParams.sortField && ["name"],
      },
      defaultWorkSpace?.id.toString(),
    )
      .then((res) => {
        let systems = res?.data?.nodeResources?.map((system: any) => {
          return {
            ...system?.properties,
            id: system?.identity?.low,
            // realNodeId: system?.realNodeId
          };
        });

        setSystemData(systems);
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
  const removeSelectedSystemTemplate = (rowData: any, column: any, label: string, options?: any) => {
    const field = column?.field;
    const value = rowData?.[field];
    return (
      <div style={{ display: "flex" }}>
        <div className="col-9 p-0">{rowData.name}</div>
        <div className="col-3 p-0 text-right">
          <span
            className="p-chip-remove-icon pi pi-times-circle cursor-pointer"
            style={{ color: "red" }}
            onClick={() => {
              removeSystemScope(rowData?._id?.low);
              // filteredSelectKey(rowData?.key);
            }}
          >
            {" "}
          </span>
        </div>
      </div>
    );
  };
  console.log("system data", systemData);

  return (
    <div className="col-12">
      <div className="card">
        <div className="grid">
          <div className="col-9">
            {loading ? (
              <ProgressSpinner />
            ) : (
              <DataTable
                value={systemData}
                tableStyle={{ minWidth: "50rem" }}
                selectionMode={"multiple"}
                selection={selectedSystemData}
                onSelectionChange={(e) => {
                  setSelectedSystemData(e?.value);
                }}
                dataKey={selectedSystemData.id}
                emptyMessage={t("Systems Not Found")}
                showGridlines
                // paginator
                // rows={lazyParams.rows}
                // rowsPerPageOptions={[5, 10, 25, 50]}
              >
                <Column selectionMode="multiple" headerStyle={{ width: "3rem" }}></Column>
                <Column field="name" header={t("Name")}></Column>
                <Column field="description" header={t("Description")}></Column>
                <Column field="tag" header={t("Tag")}></Column>
                <Column field="createdAt" header={t("Created At")}></Column>
              </DataTable>
            )}
          </div>
          <div className="col-3">
            <DataTable value={selectedSystemData} showGridlines emptyMessage={t("No System Select")}>
              <Column
                field="name"
                header={t("Selected")}
                body={(data: any, options: ColumnBodyOptions) => {
                  return removeSelectedSystemTemplate(data, options.column, "remove");
                }}
              ></Column>
            </DataTable>
          </div>
        </div>
      </div>
    </div>
  );
};
