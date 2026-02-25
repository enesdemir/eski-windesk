import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Tree } from "primereact/tree";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../app/hook";
import { SignumToolbar } from "../../components/SignumComponents";
import useToast from "../../hooks/useToast";
import FacilityStructureLazyService from "../../services/facilitystructurelazy";
import Export, { ExportType } from "../FacilityStructure/Export/Export";
import SetJointSpaceComponent from "./SetJointSpaceComponent";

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

const JointSpace = () => {
  const [data, setData] = useState<Node[]>([]);
  const [loading, setLoading] = useState(false);
  const [exportDia, setExportDia] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedBuilding, setSelectedBuilding] = useState();
  const [selectedBuildingKey, setSelectedBuildingKey] = useState<any>();
  const [expandedKeys, setExpandedKeys] = useState({});

  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    loadLazyData();
  }, []);

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i?.children);
      i.icon = "pi pi-fw pi-building";
      i.label = i.name;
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
    <div className="container" id="ExportJointSpacesBox">
      {/* <SignumToolbar handleExport={() => setExportDia(true)} /> */}

      <Dialog
        id="ExportDialog"
        header={t("Export")}
        visible={exportDia}
        style={{ width: "40vw" }}
        footer={() => (
          <div id="ExportBox">
            <Button
              id="ExportCancelBtn"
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
          exportType={ExportType.JointSpace}
        />
      </Dialog>

      <div className="formgrid grid" id="SearchFormGrid">
        <div className="col-12 md:col-4" id="SearchFormColumn">
          <div className="card" id="SearchFormBoxTree">
            <Tree
              id="SelectBuildingKeyTree"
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

        <div className="col-12 md:col-8 mt-4" id="SetJointSpaceComponentBox">
          {selectedBuildingKey && (
            <SetJointSpaceComponent
              selectedBuildingKey={selectedBuildingKey}
              setSelectedBuildingKey={setSelectedBuilding}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default JointSpace;
