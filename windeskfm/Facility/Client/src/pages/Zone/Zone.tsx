import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
// import { useAppDispatch, useAppSelector } from "../../app/hook";
// import { save } from "../../features/tree/treeSlice";
import { Tree } from "primereact/tree";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumToolbar } from "../../components/SignumComponents";
import useToast from "../../hooks/useToast";
import FacilityStructureLazyService from "../../services/facilitystructurelazy";
import Export, { ExportType } from "../FacilityStructure/Export/Export";
import ImportZone from "./ImportZone";
import SetZoneComponent from "./SetZoneComponent";

interface Node {
  cantDeleted: boolean;
  children: Node[];
  description: string;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  name: string;
  realm: string;
  tag: string[];
  formTypeId?: string;
  _id: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  labels?: string[]; // for form type
  parentId?: string;
  className?: string;
  Name?: string;
  nodeType: string;
  leaf: boolean;
}

const Zone = () => {
  const [data, setData] = useState<Node[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportDia, setExportDia] = useState(false);
  const [importDia, setImportDia] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedBuildingKey, setSelectedBuildingKey] = useState<any>();
  const [expandedKeys, setExpandedKeys] = useState({});

  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    loadLazyData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i?.children);
      i.icon = "pi pi-fw pi-building";
      i.label = i.name || i.Name;
      if (i.nodeType === "Building") {
        i.leaf = true;
      }
    }
  };

  const loadLazyData = () => {
    FacilityStructureLazyService.findAll()
      .then((res) => {
        let temp = JSON.parse(JSON.stringify([res.data] || []));
        fixNodes(temp);
        temp[0].selectable = false; // root node is not selectable
        setData(temp);
        setExpandedKeys({ [res.data.key]: true });
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err?.response ? err?.response?.data?.message : err.message,
          life: 2000,
        });
      });
  };

  return (
    <div className="container" id="ImportZonesBox">
      {/* <SignumToolbar handleImport={() => setImportDia(true)} handleExport={() => setExportDia(true)} /> */}

      <Dialog
        id="ImportDialog"
        header={t("Import")}
        visible={importDia}
        style={{ width: "40vw" }}
        onHide={() => {
          setImportDia(false);
        }}
      >
        <ImportZone setImportDia={setImportDia} />
      </Dialog>

      <Dialog
        id="ExportDialog"
        header={t("Export")}
        visible={exportDia}
        style={{ width: "40vw" }}
        footer={() => (
          <div id="CancelEzportBox">
            <Button
              id="CancelBtn"
              label={t("Cancel")}
              icon="pi pi-times"
              onClick={() => {
                setExportDia(false);
              }}
              className="p-button-text"
            />
            <Button
              id="ExportBtn"
              label={t("Export")}
              icon="pi pi-check"
              onClick={() => setSubmitted(true)}
              autoFocus
            />
          </div>
        )}
        onHide={() => {
          setExportDia(false);
        }}
      >
        <Export
          submitted={submitted}
          setSubmitted={setSubmitted}
          setExportDia={setExportDia}
          exportType={ExportType.Zone}
        />
      </Dialog>

      <div className="formgrid grid" id="SearchGrid">
        <div className="col-12 md:col-4" id="SearchColumn">
          <div className="card" id="SearchBoxTree">
            <Tree
              id="SearchTree"
              selectionMode="single"
              selectionKeys={selectedBuildingKey?.key}
              onSelect={(e) => {
                setSelectedBuildingKey(e.node?.key);
              }}
              expandedKeys={expandedKeys}
              onToggle={(e) => {
                setExpandedKeys(e.value);
              }}
              loading={loading}
              value={data}
              filter
              filterBy="name,code"
              filterPlaceholder={t("Search")}
              nodeTemplate={(data: Node, options) => (
                <span className="flex align-items-center font-bold">{data.name} </span>
              )}
            />
          </div>
        </div>

        <div className="col-12 md:col-8 mt-4" id="SetZoneComponentBox">
          {selectedBuildingKey && (
            <SetZoneComponent
              selectedBuildingKey={selectedBuildingKey}
              setSelectedBuildingKey={setSelectedBuildingKey}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default Zone;
