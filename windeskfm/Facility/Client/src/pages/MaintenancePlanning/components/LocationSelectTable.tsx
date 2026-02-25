import { Column, ColumnBodyOptions } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { ProgressSpinner } from "primereact/progressspinner";
import { TreeNode } from "primereact/treenode";
import React, { useEffect, useState, useRef } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../hooks/useToast";
import FacilityStructureLazyService from "../../../services/facilitystructurelazy";
import WorkspaceResourcesService from "../../../services/workspaceResources";

interface Params {
  setSelectedLocationData: any;
  selectedLocationData: any;
  removeLocationScope: any;
  defaultWorkSpace: any;
}

export const LocationSelectTable = ({
  setSelectedLocationData,
  selectedLocationData,
  removeLocationScope,
  defaultWorkSpace,
}: Params) => {
  const { t } = useTranslation(["common"]);

  const { toast } = useToast();
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedKeys, setSelectedKeys] = useState<any | null>(null);
  const [locationsData, setLocationsData] = useState<any>([]);
  const hasPreselectedRef = useRef(false);

  // Reset flag when selectedLocationData changes (e.g., when modal opens/closes or different plan is opened)
  useEffect(() => {
    if (!selectedLocationData || selectedLocationData.length === 0) {
      hasPreselectedRef.current = false;
    }
  }, [selectedLocationData]);

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 1000,
    page: 0,
    // orderBy: "ASC",
    orderByColumn: ["name"],
    sortField: null as string | null | undefined,
    sortOrder: 1,
    filters: {},
  });

  const fixNodes = (node: any) => {
    node.label = node.name;
    // node.key = node.id;
    if (node.children) {
      node.children = node.children?.map((child: any) => fixNodes(child));
    }
    return node;
  };

  useEffect(() => {
    if (selectedKeys && Object.keys(selectedKeys).length === 0) {
      setSelectedLocationData();
    }
  }, [selectedKeys]);

  useEffect(() => {
    if (selectedLocationData && selectedLocationData.length === 0) {
      setSelectedKeys(null);
    }
  }, [selectedLocationData]);

  const getAllLocations = async () => {
    setLoading(true);
    WorkspaceResourcesService.getWorkspaceStructures(
      {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: !lazyParams.sortField ? ["name"] : [lazyParams.sortField],
      },
      defaultWorkSpace?.id.toString(),
    )
      .then((res) => {
        let structures = res?.data?.nodeResources?.map((node: any) => {
          return {
            ...node?.properties,
            id: node?.id,
            realNodeId: node?.realNodeId ? String(node.realNodeId) : undefined,
          };
        });

        setLocationsData(structures);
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

  useEffect(() => {
    getAllLocations();
  }, []);

  // Edit modunda: scopeData üzerinden gelen seçili lokasyonları,
  // tablodaki satırlarla (locationsData) realNodeId üzerinden eşleyip
  // DataTable içinde seçili görünmesini sağla.
  useEffect(() => {
    // Eğer zaten preselected yapıldıysa tekrar yapma (infinite loop'u önlemek için)
    if (hasPreselectedRef.current) {
      return;
    }

    if (!locationsData?.length || !selectedLocationData || !selectedLocationData.length) {
      return;
    }

    // Bakım planından gelen lokasyonlar realNodeId içeriyor (FacilityStructures node.id),
    // getWorkspaceStructures'tan gelen lokasyonlar da realNodeId içeriyor.
    // Bu ikisini eşleştiriyoruz.
    const preselected = locationsData.filter((location: any) => {
      return selectedLocationData.some((selectedLoc: any) => {
        // realNodeId eşleşmesi (string normalize edilmiş)
        if (selectedLoc.realNodeId && location.realNodeId && String(selectedLoc.realNodeId) === String(location.realNodeId)) {
          return true;
        }
        return false;
      });
    });

    if (preselected.length > 0) {
      hasPreselectedRef.current = true;
      setSelectedLocationData(preselected);
    }
  }, [locationsData, selectedLocationData, setSelectedLocationData]);

  const filteredSelectKey = (key: any) => {
    let filteredKey = selectedKeys;
    if (filteredKey) {
      delete filteredKey[key];
    }
    setSelectedKeys(filteredKey);
  };

  // const removeTemplate = (rowData: any, column: any, label: string, options?: any) => {
  //   const field = column?.field;
  //   const value = rowData?.[field];
  //   return (
  //     <span
  //       className="p-chip-remove-icon pi pi-times-circle"
  //       onClick={() => {
  //         removeLocationScope(rowData.id);
  //         filteredSelectKey(rowData?.key);
  //       }}
  //     >
  //       {" "}
  //     </span>
  //   );
  // };

  const removeSelectedLocationTemplate = (rowData: any, column: any, label: string, options?: any) => {
    const field = column?.field;
    // const value = rowData?.[field];
    return (
      <div style={{ display: "flex" }}>
        <div className="col-9 p-0">{rowData.name}</div>
        <div className="col-3 p-0 text-right">
          <span
            className="p-chip-remove-icon pi pi-times-circle cursor-pointer"
            style={{ color: "red" }}
            onClick={() => {
              removeLocationScope(rowData.id);
              filteredSelectKey(rowData?.key);
            }}
          >
            {" "}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="col-12">
      <div className="card">
        <div className="grid">
          <div className="col-9">
            {loading ? (
              <ProgressSpinner />
            ) : (
              <>
                <DataTable
                  value={locationsData}
                  showGridlines
                  tableStyle={{ minWidth: "50rem" }}
                  selectionMode={"multiple"}
                  selection={selectedLocationData}
                  onSelectionChange={(e) => {
                    setSelectedLocationData(e?.value);
                  }}
                  dataKey="id"
                  emptyMessage={t("Locations Not Found")}
                >
                  <Column selectionMode="multiple" headerStyle={{ width: "3rem" }}></Column>
                  <Column field="name" header={t("Name")}></Column>
                  <Column field="Building" header={t("Building")}></Column>
                  <Column field="nodeType" header={t("Type")}></Column>
                </DataTable>
              </>
            )}
          </div>
          <div className="col-3">
            {/* <--- YENİ TASARIMDAN SONRA KALDIRILAN SEÇİLMİŞ LOCATİON NAME CHIPS'LERİ ---> */}
            {/* <div className="card flex flex-wrap align-items-center gap-2">
              {selectedLocationData?.map((loc: any, l: any) => (
                <div className="p-chip p-component" key={l}>
                  <span className="p-chip-text">{loc.name}</span>
                  <span
                    className="p-chip-remove-icon pi pi-times-circle"
                    onClick={() => {
                      removeLocationScope(loc.id);
                      filteredSelectKey(loc?.key);
                    }}
                  >
                    {" "}
                  </span>
                </div>
              ))}
            </div> */}
            {/* <--- ---> */}
            <DataTable value={selectedLocationData} showGridlines emptyMessage={t("No Location Select")}>
              <Column
                field="name"
                header={t("Selected")}
                body={(data: any, options: ColumnBodyOptions) => {
                  return removeSelectedLocationTemplate(data, options.column, "remove");
                }}
              ></Column>
            </DataTable>
          </div>
        </div>
      </div>
    </div>
  );
};
