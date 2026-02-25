import { Button } from "primereact/button";
import { ConfirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { Tree } from "primereact/tree";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import useToast from "../../hooks/useToast";
import JointSpaceService from "../../services/jointSpace";
import JointSpaceServices from "../../services/jointSpaces";
import DisplayNode from "../FacilityStructure/Display/DisplayNode";
import JointSpaceForm from "./Forms/JointSpaceForm";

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
  leaf: boolean;
}

interface Params {
  selectedBuildingKey: any;
  setSelectedBuildingKey: React.Dispatch<React.SetStateAction<any>>;
}
const SetJointSpaceComponent = ({ selectedBuildingKey, setSelectedBuildingKey }: Params) => {
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [selectedKeysName, setSelectedKeysName] = useState<string[]>([]);
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>([]);
  const [selectedNodeKeys, setSelectedNodeKeys] = useState<any>([]);
  const [deleteNodeKey, setDeleteNodeKey] = useState<any>("");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>();
  const [addDia, setAddDia] = useState(false);
  const [editDia, setEditDia] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const { toast } = useToast();
  const navigate = useNavigate();
  const [expandedKeys, setExpandedKeys] = useState({});
  const [loadedNode, setLoadedNode] = useState<any>({});
  const [submitted, setSubmitted] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [display, setDisplay] = useState(false);
  const [displayKey, setDisplayKey] = useState("");
  const [nodeType, setNodeType] = useState<string | undefined>("");

  const { t } = useTranslation(["common"]);

  const jointspacesNode =
    data && data[0].children && data[0].children.find((item: any) => item.nodeType === "JointSpaces");

  const getJointSpace = async () => {
    const key = selectedBuildingKey || "";

    let nodeParameters = {
      key: key,
      leafType: "Space",
      rootLabels: ["Building"], // Building properties'içinden dinamik olarak alınacak
    };

    await JointSpaceServices.findByKeyAndLeaf(nodeParameters)
      .then((res) => {
        // console.log("-------res", res.data);
        if (!res.data.children) {
          setData([res.data] || []);
          let temp = JSON.parse(JSON.stringify([res.data] || []));
          fixNodes(temp);
          setData(temp);
        } else if (res.data.children) {
          setData([res.data] || []);
          let temp = JSON.parse(JSON.stringify([res.data] || []));
          fixNodes(temp);
          setData(temp);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (err.response?.status === 500) {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("Joint Space not found"),
            life: 3000,
          });
          setTimeout(() => {
            navigate("/jointspace");
          }, 3000);

          setLoading(false);
        }
      });
  };

  useEffect(() => {
    getJointSpace();
    setSelectedKeysName([]);
    setSelectedKeys([]);
    setExpandedKeys({ [selectedBuildingKey]: true });
  }, [selectedBuildingKey]);

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.icon = "pi pi-fw pi-building";
      i.label = i.name || i.Name;
      // console.log(i, ",,,,,,,,,,,,,,,,,,,,")
      if ((i.nodeType === "Space" || i.nodeType === "JointSpace") && i.isBlocked !== true) {
        i.selectable = true;
      } else {
        i.selectable = false;
      }

      if (i.name === "Joint Space") {
        i.icon = "pi pi-fw pi-star-fill";
      }
    }
  };

  const fixNodesSearch = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodesSearch(i.children);
      i.label = i.name;
      if (i.children.length > 0) {
        setExpandedKeys((prev) => ({ ...prev, [i.key]: true }));
      }
    }
  };

  const deleteItem = (key: string) => {
    JointSpaceService.remove(key)
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Joint Space Deleted"),
          life: 3000,
        });
        // getJointSpace();
        rollBack(jointspacesNode.key);
        setSelectedNodeKey([]);
        setSelectedKeys([]);
        setSelectedNodeKeys([]);
        setSelectedKeysName([]);
        setDisplay(false);
        // rollBack();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });

        // rollBack();
      });
  };

  // const findKeyName = (data: any) => {
  //   setSelectedKeysName([]);

  //   // if (data.length > 0) {
  //   //   data.map((key: any) => {
  //   //     FacilityStructureService.nodeInfo(key).then((res) => {
  //   //       setSelectedKeysName((prev) => [...prev, res.data.properties.name]);
  //   //     });
  //   //   });
  //   // }
  // };

  // const showSuccess = (detail: string) => {
  //   toast?.current?.show({
  //     severity: "success",
  //     summary: t("Successful"),
  //     detail: detail,
  //     life: 3000,
  //   });
  // };

  const renderFooterAdd = () => {
    return (
      <div id="AddBox">
        <Button
          id="AddCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setAddDia(false);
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

  const rollBack = async (key?: any, dragingNode?: any) => {
    setLoading(true);
    // console.log(loadedNode);
    // console.log(key);

    const temp = key ? (loadedNode[key] ? [...loadedNode[key], key] : [key]) : loadedNode[selectedNodeKey];

    JointSpaceServices.loadStructureWithPath([selectedBuildingKey, ...temp])
      .then((res) => {
        const parent = res.data.children.find((item: any) => item.key === selectedBuildingKey);

        let fixedNodes = JSON.parse(JSON.stringify([parent] || []));
        fixNodes(fixedNodes);
        setData(fixedNodes);
        if (key && dragingNode) {
          setLoadedNode((prev: any) => ({ ...prev, [dragingNode]: temp }));
        }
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

  const renderFooterEdit = () => {
    return (
      <div id="EditBox">
        <Button
          id="EditCancelBtn"
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setEditDia(false);
          }}
          className="p-button-text"
        />
        <Button id="EditSaveBtn" label={t("Save")} icon="pi pi-check" onClick={() => setSubmitted(true)} autoFocus />
      </div>
    );
  };

  const handleKeyDownSearch = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      JointSpaceService.lazyLoadSearch(_searchKey)
        .then((response) => {
          fixNodesSearch([response.data]);
          setData([response.data]);

          _searchKey = "";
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
  };

  const handleChangeSearch = (e: any) => {
    if (e.target.value === "") {
      getJointSpace();
      setExpandedKeys({});
    }
  };

  const filterTemplate = (event: any, options: any) => {
    return (
      <span className="p-input-icon-left" style={{ width: "100%" }}>
        <i className="pi pi-search" />
        <InputText
          style={{ width: "100%" }}
          onKeyDown={handleKeyDownSearch}
          onChange={handleChangeSearch}
          placeholder={t("Search")}
        />
      </span>
    );
  };

  return (
    <div className="container" id="DeleteConfirmationBox">
      <ConfirmDialog
        id="DeleteConfirmationDialog"
        visible={delDia}
        onHide={() => setDelDia(false)}
        message={t("Do you want to delete?")}
        header={t("Delete Confirmation")}
        icon="pi pi-exclamation-triangle"
        accept={() => deleteItem(deleteNodeKey)}
        acceptLabel={t("Yes")}
        rejectLabel={t("No")}
      />
      <Dialog
        className="mydialogpanel mygeneraldialogpanel"
        id="JointSpaceDetailDialog"
        header={() => (
          <div className="flex" style={{ paddingBottom: "1.5rem" }}>
            <span className="task-header-title mt-2">{t("Joint Space Detail")}</span>
          </div>
        )}
        visible={display}
        position={"right"}
        modal={false}
        style={{ width: "30vw" }}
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

      <Dialog
        id="AddNewItemDialog"
        header={t("Add New Item")}
        visible={addDia}
        style={{ width: "60vw" }}
        footer={renderFooterAdd}
        onHide={() => {
          setAddDia(false);
        }}
      >
        <JointSpaceForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          setSelectedNodeKey={setSelectedNodeKey}
          selectedSpaceKeys={selectedKeys}
          selectedKeysName={selectedKeysName}
          setSelectedKeysName={setSelectedKeysName}
          editDia={editDia}
          // getJointSpace={getJointSpace}
          getJointSpace={() => {
            rollBack(jointspacesNode.key);
          }}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          setSelectedSpaceKeys={setSelectedKeys}
          isUpdate={isUpdate}
          setIsUpdate={setIsUpdate}
          jointSpaceData={data}
          setSelectedNodeKeys={setSelectedNodeKeys}
          selectedNodeKeys={selectedNodeKeys}
          nodeType={nodeType}
          loading={loading}
          setLoading={setLoading}
        />
      </Dialog>

      <div id="DataUpdateBox">
        <Dialog
          id="EditItemDialog"
          header={t("Edit Item")}
          visible={editDia}
          style={{ width: "60vw" }}
          footer={renderFooterEdit}
          onHide={() => {
            setEditDia(false);
          }}
        >
          <JointSpaceForm
            submitted={submitted}
            setSubmitted={setSubmitted}
            selectedNodeKey={selectedNodeKey}
            setSelectedNodeKey={setSelectedNodeKey}
            selectedSpaceKeys={selectedKeys}
            selectedKeysName={selectedKeysName}
            setSelectedKeysName={setSelectedKeysName}
            editDia={editDia}
            getJointSpace={() => {
              rollBack(jointspacesNode.key);
            }}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            setSelectedSpaceKeys={setSelectedKeys}
            isUpdate={isUpdate}
            setIsUpdate={setIsUpdate}
            jointSpaceData={data}
            setSelectedNodeKeys={setSelectedNodeKeys}
            selectedNodeKeys={selectedNodeKeys}
            nodeType={nodeType}
            loading={loading}
            setLoading={setLoading}
          />
        </Dialog>
      </div>

      {/* <h3>{t("Joint Space")}</h3> */}
      <div id="SelectSpaceBox">
        <h4 id="SelectSpaceTitle">{t("Selected Spaces")}:</h4>
        <span id="SelectSpaceSpan" style={{ fontWeight: "bold", fontSize: "14px", color: "red" }}>{` ${selectedKeysName
          .toString()
          .replaceAll(",", ", ")} `}</span>

        {selectedKeys.length > 1 && (
          <div className="mt-4" id="JoinBox">
            <Button
              id="JoinBtn"
              label={t("Join")}
              icon="pi pi-check"
              className="ml-2"
              onClick={() => setAddDia(true)}
            />
          </div>
        )}
      </div>
      <div className="field mt-4" id="CheckBoxTreeBox">
        <Tree
          loading={loading}
          value={data}
          expandedKeys={expandedKeys}
          onToggle={(e) => {
            setExpandedKeys(e.value);
          }}
          dragdropScope="-"
          filter
          filterTemplate={filterTemplate}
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
            // setSelectedNodeKey(event.value);
            setSelectedNodeKeys(event.value);
            setSelectedKeys(Object.keys(event.value));
            // findKeyName(Object.keys(event.value));
            // console.log("selected node keys: ", selectedNodeKeys);
            // console.log("selected keys: ", selectedKeys);
          }}
          onExpand={(e: any) => {
            setLoading(true);
            let nodeParameters: any = {};

            nodeParameters = {
              key: e.node.key,
              leafType: "Space",
              rootLabels: [e.node.nodeType],
            };

            JointSpaceServices.findByKeyAndLeaf(nodeParameters)
              .then((res) => {
                if (!res.data.children) {
                  return;
                } else {
                  setLoadedNode((prev: any) => {
                    for (const item of res.data.children) {
                      prev[item.key] = prev[e.node.key] ? [...prev[e.node.key], e.node.key] : [e.node.key];
                    }

                    return prev;
                  });
                  let temp = JSON.parse(JSON.stringify([res.data] || []));
                  fixNodes(temp);
                  e.node.children = temp[0].children;
                  setData([...data]);
                  setExpandedKeys((prev) => ({ ...prev, [e.node.key]: true }));
                }
                setLoading(false);
              })
              .catch((err) => {
                if (err.response?.status === 500) {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: "Joint Space not found",
                    life: 3000,
                  });
                  setTimeout(() => {
                    navigate("/jointspace");
                  }, 3000);

                  setLoading(false);
                }
              });
          }}
          selectionKeys={selectedNodeKeys}
          propagateSelectionUp={false}
          className="font-bold"
          nodeTemplate={(data: Node, options) => (
            <span className="flex align-items-center font-bold" id="FlexAlignSpan">
              {data.name}{" "}
              {
                <>
                  <span className="ml-4" id="JointSpaceSpan">
                    {data.nodeType === "JointSpace" ? (
                      <div id="JointSpaceDeleteBox">
                        <Button
                          id="DeleteBtn"
                          icon="pi pi-trash"
                          className="p-button-rounded p-button-secondary p-button-text"
                          aria-label="Delete"
                          onClick={() => {
                            setDeleteNodeKey(data.key);
                            setDelDia(true);
                          }}
                          title={t("Delete")}
                        />
                      </div>
                    ) : null}
                  </span>
                  <span id="JointSpaceDisplaySpan">
                    {data.nodeType === "JointSpace" ? (
                      <Button
                        id="DisplayBtn"
                        icon="pi pi-eye"
                        className="p-button-rounded p-button-secondary p-button-text"
                        aria-label="Display"
                        onClick={() => {
                          setDisplay(true);
                          setDisplayKey(data.key);
                          setNodeType(data.nodeType);
                        }}
                        title={t("Display")}
                      />
                    ) : null}
                  </span>
                  {/* {console.log(data.key, "data keeyyyy")} */}
                  <span id="JointSpaceEditItemSpace">
                    {data.nodeType === "JointSpace" ? (
                      <Button
                        id="EditItemBtn"
                        icon="pi pi-pencil"
                        className="p-button-rounded p-button-secondary p-button-text"
                        aria-label="Edit Itemvfvfv"
                        onClick={() => {
                          setSelectedNodeKey(data.key);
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

export default SetJointSpaceComponent;
