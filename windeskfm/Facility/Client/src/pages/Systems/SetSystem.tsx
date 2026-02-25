import { Button } from "primereact/button";
import { ConfirmDialog } from "primereact/confirmdialog";
import { ContextMenu } from "primereact/contextmenu";
import { Dialog } from "primereact/dialog";
import { Tree } from "primereact/tree";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumToolbar } from "../../components/SignumComponents";
import useToast from "../../hooks/useToast";
import SystemService from "../../services/systems";
import SystemForm from "./Forms/SystemForm";
import { SystemExport } from "./SystemExport";
import { SystemImport } from "./SystemImport";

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
  email?: string;
  canDelete?: boolean;
  className?: string;
  id: {
    low: string;
    high: string;
  };
}

const SetSystem = () => {
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [expandedKeys, setExpandedKeys] = useState({});
  const [selectedNodeId, setSelectedNodeId] = useState<any>("");
  const [nodeType, setNodeType] = useState<any>("");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Node[]>([]);
  const [systemData, setSystemData] = useState<Node[]>([]);
  const [addDia, setAddDia] = useState(false);
  const [editDia, setEditDia] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const cm: any = React.useRef(null);
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [canDelete, setCanDelete] = useState<boolean>(false);
  const { t } = useTranslation(["common"]);
  const [importDia, setImportDia] = useState(false);
  const [exportDia, setExportDia] = useState(false);

  const menu1 = [
    {
      label: t("Add Item"),
      icon: "pi pi-plus",
      command: () => {
        setAddDia(true);
      },
    },
  ];

  const menu2 = [
    {
      label: t("Add Item"),
      icon: "pi pi-plus",
      command: () => {
        setAddDia(true);
      },
    },
    {
      label: t("Edit Item"),
      icon: "pi pi-pencil",
      command: () => {
        setIsUpdate(true);
        setEditDia(true);
      },
    },
    {
      label: t("Delete"),
      icon: "pi pi-trash",
      command: () => {
        setDelDia(true);
      },
    },
  ];

  const getSystems = () => {
    setLoading(true);
    SystemService.findAll()
      .then((res) => {
        if (!res.data.root.children) {
          let temp = JSON.parse(JSON.stringify([res.data.root.properties] || []));
          fixNodes(temp);
          setData(temp);
        } else if (res.data.root.children) {
          // let _expandedKey: { [key: string]: boolean } = {};
          // let rootKey: string = res.data.root.key;
          // _expandedKey[rootKey] = true;
          // setExpandedKeys(_expandedKey);

          let temp = JSON.parse(JSON.stringify([res.data.root] || []));
          fixNodes(temp);
          setData(temp);
          setSystemData(temp[0].children);
        }
        setLoading(false);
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

  const deleteItem = (id: string) => {
    SystemService.remove(id)
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("System Deleted"),
          life: 2000,
        });
        getSystems();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  const renderFooterAdd = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Add")} icon="pi pi-check" onClick={() => setSubmitted(true)} autoFocus />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button label={t("Save")} icon="pi pi-check" onClick={() => setSubmitted(true)} autoFocus />
      </div>
    );
  };

  return (
    <div className="container">
      {(() => {
        if (canDelete === false) {
          return <ContextMenu model={menu1} ref={cm} />;
        } else {
          return <ContextMenu model={menu2} ref={cm} />;
        }
      })()}

      <ConfirmDialog
        visible={delDia}
        onHide={() => setDelDia(false)}
        message={t("Do you want to delete?")}
        header={t("Delete Confirmation")}
        icon="pi pi-exclamation-triangle"
        accept={() => deleteItem(selectedNodeId)}
        acceptLabel={t("Yes")}
        rejectLabel={t("No")}
      />
      <Dialog
        header={t("Add New Item")}
        visible={addDia}
        style={{ width: "40vw" }}
        footer={renderFooterAdd}
        className="dial"
        onHide={() => {
          setAddDia(false);
        }}
      >
        <SystemForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          selectedNodeId={selectedNodeId}
          editDia={editDia}
          getSystems={getSystems}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          isUpdate={isUpdate}
          setIsUpdate={setIsUpdate}
          setExpandedKeys={setExpandedKeys}
        />
      </Dialog>
      <Dialog
        header={t("Edit Item")}
        visible={editDia}
        style={{ width: "40vw" }}
        footer={renderFooterEdit}
        onHide={() => {
          setEditDia(false);
        }}
      >
        <SystemForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          selectedNodeId={selectedNodeId}
          editDia={editDia}
          getSystems={getSystems}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          isUpdate={isUpdate}
          setIsUpdate={setIsUpdate}
        />
      </Dialog>

      <SignumToolbar
        fieldString={t("System")}
        handleImport={() => setImportDia(true)}
        handleExport={() => setExportDia(true)}
      />

      <SystemImport importDia={importDia} setImportDia={setImportDia} getSystems={getSystems} />

      <SystemExport
        data={systemData}
        setExportDia={setExportDia}
        exportDia={exportDia}
        setSubmitted={setSubmitted}
        submitted={submitted}
      />

      {/* {console.log(systemData, "systemData", data, "dataaaaa")} */}
      <div className="field">
        <Tree
          loading={loading}
          value={data as any}
          expandedKeys={expandedKeys}
          onToggle={(e) => {
            setExpandedKeys(e.value);
            console.log(e.value, "e.value");
          }}
          dragdropScope="-"
          contextMenuSelectionKey={selectedNodeKey ? selectedNodeKey : ""}
          onContextMenuSelectionChange={(event: any) => setSelectedNodeKey(event.value)}
          onContextMenu={(event: any) => {
            setCanDelete(event.node.canDelete); // for use import building control on context menu
            setNodeType(event.node.className);
            setSelectedNodeId(event.node._id.low);
            setSelectedNodeKey(event.node.key);

            cm.current.show(event.originalEvent);
            // if (event.node.canDelete === true) {
            //   cm.current.hide(event.originalEvent);
            // }
          }}
          filter
          filterBy="name,code"
          filterPlaceholder={t("Search")}
          nodeTemplate={(data: Node, options) => (
            <span className="flex align-items-center font-bold">
              {data.label}{" "}
              {
                <>
                  <span className="ml-4 ">
                    {data.canDelete === false && (
                      <Button
                        icon="pi pi-plus"
                        className="p-button-rounded p-button-secondary p-button-text"
                        aria-label={t("Add Item")}
                        onClick={() => {
                          setSelectedNodeId(data.id);
                          setSelectedNodeKey(data.key);
                          setAddDia(true);
                        }}
                        title={t("Add System")}
                      />
                    )}

                    {data.className === "System" && (
                      <>
                        <Button
                          icon="pi pi-pencil"
                          className="p-button-rounded p-button-secondary p-button-text"
                          aria-label={t("Edit Item")}
                          onClick={() => {
                            setSelectedNodeKey(data.key);
                            setSelectedNodeId(data._id.low);
                            let dataKey: any = data.key;
                            setIsUpdate(true);
                            setEditDia(true);
                          }}
                          title={t("Edit Item")}
                        />
                        <Button
                          icon="pi pi-trash"
                          className="p-button-rounded p-button-secondary p-button-text"
                          aria-label={t("Delete")}
                          onClick={() => {
                            setSelectedNodeKey(data.key);
                            setSelectedNodeId(data._id.low);
                            setDelDia(true);
                          }}
                          title={t("Delete Item")}
                        />
                      </>
                    )}
                  </span>
                </>
              }
            </span>
          )}
        />
      </div>
    </div>
  );
};

export default SetSystem;
