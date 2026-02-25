import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { Toolbar } from "primereact/toolbar";
import { TreeSelect } from "primereact/treeselect";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../hooks/useToast";
import SystemComponentService from "../../services/systemComponent";
import SystemService from "../../services/systems";
import { ComponentTable } from "../Component/components";
import { TypeTable } from "../Types/components";
import { SystemComponentTable } from "./components";

interface Node {
  children: Node[];

  name: string;
  label?: string;
  labels?: string[]; // for form type
}

const SystemComponentPage = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [data, setData] = useState();
  const [selectedSystemKey, setSelectedSystemKey] = useState<any>("");
  const [selectedTypes, setSelectedTypes] = useState<any>("");
  const [selectedComponents, setSelectedComponents] = useState<any>("");
  const [isToolbarActive, setIsToolbarActive] = useState<boolean>(true);
  const [renderTable, setRenderTable] = useState<boolean>(false);
  const [visibleMenu, setVisibleMenu] = useState<boolean>(false);
  const [typeOrComponent, setTypeOrComponent] = useState<any>("");
  const [typeDia, setTypeDia] = useState(false);
  const [componentDia, setComponentDia] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState({});

  useEffect(() => {
    getSystems();
  }, []);

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.label = i.name;
    }
  };

  const getSystems = () => {
    SystemService.findAll()
      .then((res) => {
        if (res.data.root.children) {
          let _expandedKey: { [key: string]: boolean } = {};
          let rootKey: string = res.data.root.key;
          _expandedKey[rootKey] = true;
          setExpandedKeys(_expandedKey);

          let temp = JSON.parse(JSON.stringify([res.data.root] || []));
          fixNodes(temp);
          setData(temp[0].children);
        }
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  useEffect(() => {
    if (selectedSystemKey.length === 0) {
      setVisibleMenu(false);
    } else {
      setVisibleMenu(true);
    }
  }, [selectedSystemKey]);
  const selectItems = [
    { label: t("Add Type"), value: "type" },
    { label: t("Add Component"), value: "component" },
  ];
  const leftToolbarTemplate = () => {
    return (
      <React.Fragment>
        <TreeSelect
          value={selectedSystemKey}
          options={data}
          onChange={(e: any) => setSelectedSystemKey(e.value)}
          filter
          placeholder={t("Select Systems")}
        ></TreeSelect>
        {visibleMenu ? (
          <Dropdown
            style={{ marginLeft: "0.9em" }}
            value={typeOrComponent}
            options={selectItems}
            onChange={(e) => setTypeOrComponent(e.value)}
            placeholder={t("Add Type Or Component To System")}
            emptyMessage={t("No Data Found")}
          />
        ) : (
          <div></div>
        )}
      </React.Fragment>
    );
  };

  useEffect(() => {
    if (typeOrComponent === "type") {
      setTypeDia(true);
    } else if (typeOrComponent === "component") {
      setComponentDia(true);
    }
  }, [typeOrComponent]);

  const addTypeToSystem = () => {
    SystemComponentService.addTypeAndComponentToSystem({
      system_key: selectedSystemKey,
      type_keys: selectedTypes,
    })
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Type Added"),
          life: 2000,
        });
        setRenderTable(true);
      })

      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
    setTypeDia(false);
    setTypeOrComponent("");
  };
  const addComponentToSystem = () => {
    SystemComponentService.addTypeAndComponentToSystem({
      system_key: selectedSystemKey,
      component_keys: selectedComponents,
    })
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Component Added"),
          life: 2000,
        });
        setRenderTable(true);
      })

      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
    setComponentDia(false);
    setTypeOrComponent("");
  };
  const renderFooterType = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setTypeDia(false);
            setTypeOrComponent("");
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            addTypeToSystem();
          }}
          autoFocus
        />
      </div>
    );
  };

  const renderFooterComponent = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setComponentDia(false);
            setTypeOrComponent("");
          }}
          className="p-button-text"
        />
        <Button
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            addComponentToSystem();
          }}
          autoFocus
        />
      </div>
    );
  };
  return (
    <div className="grid crud-demo">
      <div className="col-12">
        <div className="card">
          <Toolbar className="mb-4" left={leftToolbarTemplate}></Toolbar>
          <Dialog
            // header="Form"
            visible={typeDia}
            footer={renderFooterType}
            style={{ width: "80vw" }}
            onHide={() => {
              setTypeDia(false);
              setIsToolbarActive(true);
              setTypeOrComponent("");
            }}
          >
            <TypeTable locatedIn={"SystemType"} setSelectedTypes={setSelectedTypes} isToolbarActive={false} />
          </Dialog>

          <Dialog
            // header="Form"
            visible={componentDia}
            footer={renderFooterComponent}
            style={{ width: "80vw" }}
            onHide={() => {
              setComponentDia(false);
              setIsToolbarActive(true);
              setTypeOrComponent("");
            }}
          >
            <ComponentTable selectionMode={"multiple"} setSelectedComponents={setSelectedComponents} />
          </Dialog>

          <SystemComponentTable
            selectedSystemData={selectedSystemKey}
            setRenderTable={setRenderTable}
            renderTable={renderTable}
          />
        </div>
      </div>
    </div>
  );
};

export default React.memo(SystemComponentPage);
