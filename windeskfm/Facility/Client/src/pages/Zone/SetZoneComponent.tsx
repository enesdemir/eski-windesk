import { Button } from "primereact/button";
import { ConfirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { Tree } from "primereact/tree";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import useToast from "../../hooks/useToast";
import ZoneService from "../../services/zone";
import ZoneServices from "../../services/zones";
import DisplayNode from "../FacilityStructure/Display/DisplayNode";
import ZoneForm from "./Forms/ZoneForm";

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
  selectable?: boolean;
  nodeType?: string;
  isBlocked?: boolean;
}

// interface FormNode {
//   code: string;
//   name: string;
//   tag: string[];
//   key: string;
//   hasParent?: boolean;
//   hasType?: boolean;
//   isActive?: boolean;
//   isDeleted?: boolean;
//   label: string;
//   children: FormNode[];
//   _type?: string;
//   formTypeId?: string;
//   selectable?: boolean;
//   _id: {
//     low: string;
//     high: string;
//   };
//   self_id: {
//     low: string;
//     high: string;
//   };
//   labelclass: string;
//   icon?: string;
// }

interface Params {
  selectedBuildingKey: any;
  setSelectedBuildingKey: React.Dispatch<React.SetStateAction<any>>;
}

const SetZoneComponent = ({ selectedBuildingKey, setSelectedBuildingKey }: Params) => {
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [selectedKeysName, setSelectedKeysName] = useState<string[]>([]);
  const [display, setDisplay] = useState(false);
  const [displayKey, setDisplayKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Node[]>([]);
  const [addDia, setAddDia] = useState(false);
  const [editDia, setEditDia] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const cm: any = React.useRef(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [deleteNodeKey, setDeleteNodeKey] = useState<any>("");
  const [nodeType, setNodeType] = useState<string | undefined>("");
  const [expandedKeys, setExpandedKeys] = useState({});
  const zonesNode: any =
    data && data[0] && data[0].children && data[0].children.find((item: any) => item.nodeType === "Zones");

  const { t } = useTranslation(["common"]);

  const getZone = async () => {
    const key = selectedBuildingKey || "";

    let nodeParameters = {
      key: key,
      leafType: "Space",
      rootLabels: ["Building"], // Building properties'içinden dinamik olarak alınacak
    };

    await ZoneServices.findByKeyAndLeaf(nodeParameters)
      .then((res) => {
        setData([res.data] || []);
        let temp = JSON.parse(JSON.stringify([res.data] || []));
        fixNodes(temp);
        setData(temp);
        setLoading(false);
      })
      .catch((err) => {
        if (err.response?.status === 500) {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: "Zone not found",
            life: 3000,
          });
          setTimeout(() => {
            navigate("/zone");
          }, 3000);

          setLoading(false);
        }
      });
  };

  useEffect(() => {
    getZone();
    setSelectedKeysName([]);
    setSelectedKeys([]);
    setExpandedKeys({ [selectedBuildingKey]: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBuildingKey]);

  // const fixNodesClassification = (nodes: Node[]) => {
  //   if (!nodes || nodes.length === 0) {
  //     return;
  //   }
  //   for (let i of nodes) {
  //     fixNodesClassification(i.children);
  //     i.label = i.name;
  //     i.selectable = true;
  //   }
  // };

  const rollBack = async (key?: any, dragingNode?: any) => {
    setLoading(true);

    const temp = [key];

    ZoneServices.loadStructureWithPath([selectedBuildingKey, ...temp])
      .then((res) => {
        const parent = res.data.children.find((item: any) => item.key === selectedBuildingKey);
        let fixedNodes = JSON.parse(JSON.stringify([parent] || []));
        fixNodes(fixedNodes);
        setData(fixedNodes);
        setExpandedKeys((prev: any) => {
          prev = {
            [res.data.key]: true,
          };
          for (let item of [selectedBuildingKey, ...temp]) {
            prev[item] = true;
          }
          return prev;
        });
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

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.icon = "pi pi-fw pi-building";
      i.label = i.name || i.Name;
      if (i.nodeType === "Space") {
        i.selectable = true;
      } else {
        i.selectable = false;
      }

      if (i.name === "Zones") {
        i.icon = "pi pi-fw pi-star-fill";
      }
    }
  };

  // const findKeyName = (data: any) => {
  //   setSelectedKeysName([]);
  //   let label = "Space";
  //   console.log("data", data);

  //   if (data.length > 0) {
  //     data.map((key: any) => {
  //       FacilityStructureService.nodeInfo(key, label).then((res) => {
  //         setSelectedKeysName((prev) => [...prev, res.data.properties.name]);
  //       });
  //     });
  //   }
  // };

  const deleteItem = (key: string) => {
    ZoneService.remove(key)
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Zone Deleted"),
          life: 2000,
        });
        // getZone();
        rollBack(zonesNode.key);
        setSelectedNodeKey([]);
        setSelectedKeys([]);
        setDisplay(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
      });
  };

  const renderFooterAdd = () => {
    return (
      <div id="AddBox">
        <Button
          id="AddCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
            // reset({ ...createZone, tag: [], category: "" }); // reset form values after canceling the create zone operation
          }}
          className="p-button-text"
        />
        <Button
          id="AddBtn"
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
        />
      </div>
    );
  };

  const renderFooterEdit = () => {
    return (
      <div id="EditBox">
        <Button
          id="EditCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
            // setLabels([]);
            // setFormTypeId(undefined);

            // setSelectedFacilityType(undefined);
            // reset({
            //   ...createZone,
            // });
          }}
          className="p-button-text"
        />
        <Button id="EditSaveBtn" label={t("Save")} icon="pi pi-check" onClick={() => setSubmitted(true)} autoFocus />
      </div>
    );
  };

  return (
    <div className="container" id="DeleteConfirmationBox">
      <ConfirmDialog
        id="DeleteConfirmationConfirmDialog"
        visible={delDia}
        onHide={() => setDelDia(false)}
        message={t("Do you want to delete?")}
        header={t("Delete Confirmation")}
        icon="pi pi-exclamation-triangle"
        accept={() => {
          deleteItem(deleteNodeKey);
        }}
        acceptLabel={t("Yes")}
        rejectLabel={t("No")}
      />
      {display && (
        <Dialog
          className="mydialogpanel mygeneraldialogpanel"
          id="ZoneDetailDialog"
          // header={t("Zone Detail")}
          header={() => (
            <div className="flex" style={{ paddingBottom: "1.5rem" }}>
              <span className="task-header-title mt-2">{t("Zone Detail")}</span>
            </div>
          )}
          visible={display}
          position={"right"}
          modal={false}
          style={{ width: "40vw" }}
          onHide={() => {
            setDisplay(false);
            setDisplayKey("");
          }}
          resizable
        >
          <div className="card">
            <DisplayNode displayKey={displayKey} nodeType={nodeType} />
          </div>
        </Dialog>
      )}

      <Dialog
        id="AddNewItemDialog"
        header={t("Add New Item")}
        visible={addDia}
        style={{ width: "40vw" }}
        footer={renderFooterAdd}
        onHide={() => {
          // setFormTypeId(undefined);
          // setLabels([]);
          setAddDia(false);
          // setSelectedFacilityType(undefined);
          // reset({ ...createZone });
        }}
      >
        <ZoneForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          setSelectedNodeKey={setSelectedNodeKey}
          editDia={editDia}
          getZone={() => {
            rollBack(zonesNode.key);
          }}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          isUpdate={isUpdate}
          setIsUpdate={setIsUpdate}
          zoneData={data}
          selectedSpaceKeys={selectedKeys}
          setSelectedSpaceKeys={setSelectedKeys}
          selectedSpaceNames={selectedKeysName}
          setSelectedSpaceNames={setSelectedKeysName}
          nodeType={nodeType}
        />
      </Dialog>

      <Dialog
        id="EditItemDialog"
        header={t("Edit Item")}
        visible={editDia}
        style={{ width: "40vw" }}
        footer={renderFooterEdit}
        onHide={() => {
          // setFormTypeId(undefined);
          // setLabels([]);
          // setAddDia(false);
          // setSelectedFacilityType(undefined);
          // reset({ ...createZone });

          setEditDia(false);
        }}
      >
        <ZoneForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          setSelectedNodeKey={setSelectedNodeKey}
          editDia={editDia}
          getZone={() => {
            rollBack(zonesNode.key);
          }}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          isUpdate={isUpdate}
          setIsUpdate={setIsUpdate}
          zoneData={data}
          selectedSpaceKeys={selectedKeys}
          setSelectedSpaceKeys={setSelectedKeys}
          selectedSpaceNames={selectedKeysName}
          setSelectedSpaceNames={setSelectedKeysName}
          nodeType={nodeType}
        />
      </Dialog>

      {/* <h3>Zone</h3> */}
      <div id="SelectedSpacesBox">
        <h4 id="SelectedSpacesTitle">{t("Selected Spaces")}:</h4>
        <span
          id="SelectedSpacesSpan"
          style={{ fontWeight: "bold", fontSize: "14px", color: "red" }}
        >{` ${selectedKeysName.toString().replaceAll(",", ", ")} `}</span>

        {selectedKeys.length > 0 && (
          <div className="mt-4" id="CreateZoneBox">
            <Button
              id="CreateZoneBtn"
              label={t("Create Zone")}
              icon="pi pi-check"
              className="ml-2"
              onClick={() => {
                setAddDia(true);
              }}
            />
          </div>
        )}
      </div>

      <div className="field mt-4" id="CheckboxBoxTree">
        <Tree
          id="CheckboxTree"
          onContextMenu={(event: any) => {
            // setSelectedFacilityType(event.node.nodeType);
            cm.current.show(event.originalEvent);
          }}
          loading={loading}
          value={data}
          expandedKeys={expandedKeys}
          onToggle={(e) => {
            setExpandedKeys(e.value);
          }}
          dragdropScope="-"
          filter
          filterBy="name,code"
          filterPlaceholder={t("Search")}
          selectionMode="checkbox"
          onSelect={(e: any) => {
            setSelectedKeysName((prev) => [...prev, e.node.name]);
          }}
          onUnselect={(e: any) => {
            setSelectedKeysName((prev) => prev.filter((item) => item !== e.node.name));
          }}
          onSelectionChange={(event: any) => {
            setSelectedNodeKey(event.value);
            setSelectedKeys(Object.keys(event.value));
            // findKeyName(Object.keys(event.value));
            // selectedKeys?.map((key) => {
            //   findKeyName(key);
            // });
          }}
          onExpand={(e: any) => {
            let nodeParameters: any = {};
            nodeParameters = {
              key: e.node.key,
              leafType: "Space",
              rootLabels: [e.node.nodeType],
            };
            ZoneServices.findByKeyAndLeaf(nodeParameters)
              .then((res) => {
                if (!res.data.children) {
                  return;
                } else {
                  let temp = JSON.parse(JSON.stringify([res.data] || []));
                  fixNodes(temp);
                  e.node.children = temp[0].children;
                  setData([...data]);
                }
                setLoading(false);
              })
              .catch((err) => {
                if (err.response?.status === 500) {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: "Zone not found",
                    life: 3000,
                  });
                  setTimeout(() => {
                    navigate("/zone");
                  }, 3000);

                  setLoading(false);
                }
              });
          }}
          selectionKeys={selectedNodeKey}
          propagateSelectionUp={false}
          className="font-bold"
          nodeTemplate={(data: Node, options) => (
            <span className="flex align-items-center font-bold" id="SelectedModeKeyBox">
              {data.label}{" "}
              {
                <>
                  <span className="ml-4" id="ZoneDeleteSpan">
                    {data.nodeType === "Zone" ? (
                      <Button
                        id="DeleteBtn"
                        icon="pi pi-trash"
                        className="p-button-rounded p-button-secondary p-button-text"
                        aria-label="Delete"
                        onClick={() => {
                          setDeleteNodeKey(data.key);
                          setDelDia(true);
                        }}
                        title={t("Delete Item")}
                      />
                    ) : null}
                  </span>
                  <span id="ZoneDisplaySpan">
                    {data.nodeType === "Zone" ? (
                      <Button
                        id="DisplayBtn"
                        icon="pi pi-eye"
                        className="p-button-rounded p-button-secondary p-button-text"
                        aria-label="Display"
                        onClick={() => {
                          setDisplay(true);
                          setDisplayKey(data.key);
                        }}
                        title={t("Display")}
                      />
                    ) : null}
                  </span>
                  <span id="ZoneEditItemSpan">
                    {data.nodeType === "Zone" ? (
                      <Button
                        id="EditItemBtn"
                        icon="pi pi-pencil"
                        className="p-button-rounded p-button-secondary p-button-text"
                        aria-label="Edit Item"
                        onClick={() => {
                          setSelectedNodeKey(data.key);
                          // let dataKey: any = data.key;
                          setIsUpdate(true);
                          setEditDia(true);
                        }}
                        title={t("Edit Item")}
                      />
                    ) : null}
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

export default SetZoneComponent;
