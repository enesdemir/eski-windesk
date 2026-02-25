import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { Tree } from "primereact/tree";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import { useAppSelector } from "../../../../app/hook";
import useToast from "../../../../hooks/useToast";
import FormTreeService from "../../../../services/formTree";
import WorkSpaceService from "../../../../services/workspace";
import EditTypeProperties from "./components/EditTypeProperties";
import TypeForm from "./forms/FormAddForm";
import TitleForm from "./forms/TitleAddForm";

// import DisplayNode from "./Display/DisplayNode";

const formTreeTypeEn = [
  { name: "Title", code: "TypeInfo" },
  { name: "Form", code: "Type" },
];

const formTreeTypeTr = [
  { name: "Başlık", code: "TypeInfo" },
  { name: "Form", code: "Type" },
];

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
  hasPlan?: boolean;
  _id: {
    low: string;
    high: string;
  };
  icon?: string;
  label?: string;
  labels?: string[]; // for form type
  parentId?: string;
  className?: string;
  code: string;
  nodeType?: string;
  _type?: string;
}

const TaskTypeTree = () => {
  const [selectedNode, setSelectedNode] = useState<any>([]);
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [selectedNodeId, setSelectedNodeId] = useState<any>("");
  const [selectedNodeData, setSelectedNodeData] = useState<Node>({} as Node);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<Node[]>([]);
  const [addDia, setAddDia] = useState(false);
  const [editDia, setEditDia] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const cm: any = React.useRef(null);
  const [selectedNodeType, setSelectedNodeType] = useState<any>("");
  const [submitted, setSubmitted] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [display, setDisplay] = useState(false);
  const [displayKey, setDisplayKey] = useState("");
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [containerType, setContainerType] = useState<string | undefined>("");
  const [showContainer, setShowContainer] = useState<boolean>(false);
  const [showForm, setShowForm] = useState<boolean>(false);
  const [expandedKeys, setExpandedKeys] = useState({});
  const language = useAppSelector((state) => state.language.language);
  const [showTypePropertiesEdit, setShowTypePropertiesEdit] = useState<boolean>(false);

  // const menu = [
  //   {
  //     label: t("Add Item"),
  //     icon: "pi pi-plus",
  //     command: () => {
  //       setSelectedFacilityType(undefined);
  //       setAddDia(true);
  //     },
  //   },
  //   {
  //     label: t("Edit Item"),
  //     icon: "pi pi-pencil",
  //     command: () => {
  //       let key = selectedNodeKey;
  //       console.log(key);
  //       console.log("test");

  //       setIsUpdate(true);
  //       setEditDia(true);
  //     },
  //   },
  //   {
  //     label: t("Show Details"),
  //     icon: "pi pi-table",
  //     command: () => {
  //       navigate({
  //         pathname: `/folderproject/${selectedNode?._id.low}`,
  //         search: createSearchParams({
  //           id: selectedNode?._id?.low,
  //           name: selectedNode?.name,
  //           wsId: selectedWorkspaceId,
  //           type: selectedNodeType
  //         }).toString()
  //       });
  //     },
  //   },
  //   {
  //     label: t("Delete"),
  //     icon: "pi pi-trash",
  //     command: () => {
  //       setDelDia(true);
  //     },
  //   },
  // ];

  // const menuRoot = [
  //   {
  //     label: t("Add Item"),
  //     icon: "pi pi-plus",
  //     command: () => {
  //       setSelectedFacilityType(undefined);
  //       setAddDia(true);
  //     },
  //   },
  // ];

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      if (i._type === "Type") {
        i.icon = "pi pi-fw pi-book";
        i.className = "formTreeType";
      }
    }
  };

  const getTaskTree = () => {
    FormTreeService.findForms()
      .then((response) => {
        let nodes = response.data.root;
        setExpandedKeys((prev) => ({ ...prev, [nodes.key]: true }));
        fixNodes([nodes]);
        setData([nodes]);
        setLoading(false);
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

  useEffect(() => {
    getTaskTree();
  }, [language]);

  const deleteItem = () => {
    if (selectedNodeType === "Folder") {
      WorkSpaceService.removeFolder(selectedNodeId)
        .then(() => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Folder Deleted"),
            life: 3000,
          });
          getTaskTree();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    } else if (selectedNodeType === "Project") {
      WorkSpaceService.removeProject(selectedNodeId)
        .then(() => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Project Deleted"),
            life: 3000,
          });
          getTaskTree();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
        });
    } else return;
  };

  const getTaskInfo = (taskId: any) => {
    setShowTypePropertiesEdit(true);
    // TaskService.nodeInfo(taskId)
    //   .then((response) => {
    //     console.log(response.data);
    //     let params = {
    //       label: ["Tasks"],
    //       code: response.data.formCode,
    //     };
    //     setTypeFormCode(response.data.formCode);
    //     setTypeProperties(response.data.children);
    //     setTypeFormName(`${response.data.tasktypeName} - ${response.data.name}`);
    //     FormTreeService.taskTypeFormControl(params)
    //       .then((res) => {
    //         console.log(res.data);
    //         console.log(typeof res.data);
    //         if (typeof res.data === "string") {
    //           setShowTypeBuilder(true);
    //         } else {
    //           setShowTaskInformation(true);
    //         }
    //       })
    //       .catch((err) => {
    //         toast?.current?.show({
    //           severity: "error",
    //           summary: t("Error"),
    //           detail: err.response ? err.response.data.message : err.message,
    //           life: 3000,
    //         });
    //       });
    //   })
    //   .catch((err) => {
    //     toast?.current?.show({
    //       severity: "error",
    //       summary: t("Error"),
    //       detail: err.response ? err.response.data.message : err.message,
    //       life: 3000,
    //     });
    //   });
  };

  const dragDropUpdate = (dragId: string, dropId: string) => {
    // FacilityStructureService.relation(dragId, dropId)
    //   .then((res) => {
    //     showSuccess("Structure Updated");
    //     getFacilityStructure();
    //   })
    //   .catch((err) => {
    //     toast?.current?.show({
    //       severity: "error",
    //       summary: t("Error"),
    //       detail: err.response ? err.response.data.message : err.message,
    //       life: 4000,
    //     });
    //     getFacilityStructure();
    //   });
  };

  const dragConfirm = (dragId: string, dropId: string) => {
    confirmDialog({
      message: t("Are you sure you want to move?"),
      header: t("Move Confirmation"),
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        setLoading(true);
        dragDropUpdate(dragId, dropId);
      },
      reject: () => {
        setLoading(true);
        getTaskTree();
      },
    });
  };

  // const showSuccess = (detail: string) => {
  //   toast?.current?.show({
  //     severity: "success",
  //     summary: t("Successful"),
  //     detail: t(detail),
  //     life: 3000,
  //   });
  // };

  return (
    <div className="container">
      {/* {(() => {
        if (selectedNodeType === "WorkSpace") {
          return <ContextMenu model={menuRoot} ref={cm} />;
        } else {
          return <ContextMenu model={menu} ref={cm} />;
        }
      })()} */}

      <ConfirmDialog
        visible={delDia}
        onHide={() => setDelDia(false)}
        message={t("Do you want to delete?")}
        header={t("Delete Confirmation")}
        icon="pi pi-exclamation-triangle"
        acceptLabel={t("Yes")}
        rejectLabel={t("No")}
        accept={() => deleteItem()}
      />

      <Dialog
        header={"Type Properties"}
        visible={showTypePropertiesEdit}
        position={"right"}
        modal
        style={{ width: "30vw", height: "100vh" }}
        // footer={renderFooter('displayPosition')}
        onHide={() => setShowTypePropertiesEdit(false)}
        draggable={false}
        resizable={false}
      >
        {/* <FormGenerate
          typeFormCode={typeFormCode}
          setShowTaskInformation={setShowTaskInformation}
          taskId={selectedNodeId}
        /> */}
        <EditTypeProperties
          selectedNodeData={selectedNodeData}
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          selectedNodeId={selectedNodeId}
          addDia={addDia}
          editDia={editDia}
          getTaskTree={getTaskTree}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          taskData={data}
          setShowTypePropertiesEdit={setShowTypePropertiesEdit}
        />
      </Dialog>

      <Dialog
        header={t("Add New Item")}
        visible={showContainer}
        style={{
          width: "20vw",
        }}
        onHide={() => {
          setShowContainer(false);
        }}
      >
        <div className="field">
          <h5 style={{ marginBottom: "0.5em" }}>{t("Container Type")}</h5>
          <Dropdown
            value={containerType}
            options={language === "en" ? formTreeTypeEn : language === "tr" ? formTreeTypeTr : formTreeTypeEn}
            optionValue="code"
            optionLabel="name"
            onChange={(event) => {
              setShowForm(true);
              setContainerType(event.value);
            }}
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}

          />
        </div>
      </Dialog>

      {(addDia === true || editDia === true) && containerType === "TypeInfo" && showForm === true ? (
        <TitleForm
          selectedNodeType={selectedNodeType}
          selectedNodeData={selectedNodeData}
          containerType={containerType}
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          selectedNodeId={selectedNodeId}
          addDia={addDia}
          editDia={editDia}
          getFormTree={getTaskTree}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          setSelectedNodeType={setSelectedNodeType}
          setContainerType={setContainerType}
          setShowContainer={setShowContainer}
          setShowForm={setShowForm}
        />
      ) : null}

      {(addDia === true || editDia === true) && containerType === "Type" && showForm === true ? (
        <TypeForm
          selectedNodeType={selectedNodeType}
          selectedNodeData={selectedNodeData}
          containerType={containerType}
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          selectedNodeId={selectedNodeId}
          addDia={addDia}
          editDia={editDia}
          getFormTree={getTaskTree}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          setSelectedNodeType={setSelectedNodeType}
          setContainerType={setContainerType}
          setShowContainer={setShowContainer}
          setShowForm={setShowForm}
        />
      ) : null}

      <Dialog
        header={t("Structure Detail")}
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
        {/* <DisplayNode displayKey={displayKey} docTypes={docTypes} /> */}
      </Dialog>

      <h2>{t("Task Type Management")}</h2>
      <div className="field">
        <Tree
          loading={loading}
          value={data}
          expandedKeys={expandedKeys}
          onToggle={(e) => {
            setExpandedKeys(e.value);
          }}
          dragdropScope="-"
          contextMenuSelectionKey={selectedNodeKey ? selectedNodeKey : ""}
          onContextMenuSelectionChange={(event: any) => {
            setSelectedNodeKey(event.value);
          }}
          onContextMenu={(event: any) => {
            setSelectedNodeType(event.node._type);
            cm.current.show(event.originalEvent);
            setSelectedNodeId(event.node._id.low);
            setSelectedNodeData(event.node);
            setSelectedNode(event.node);
          }}
          onDragDrop={(event: any) => {
            console.log(event);
            if (event.value.length > 1) {
              toast?.current?.show({
                severity: "error",
                summary: "Error",
                detail: "You can't drag here.",
                life: 2000,
              });
              return;
            }
            dragConfirm(event.dragNode._id.low, event.dropNode._id.low);
          }}
          filter
          filterBy="label,name,description,tag,key"
          filterPlaceholder={t("Search")}
          filterMode="strict"
          filterValue={search}
          onFilterValueChange={(e) => {
            setSearchParams({ search: e.value });
            setSearch(e.value);
          }}
          nodeTemplate={(data: Node, options) => (
            <span className="flex align-items-center font-bold">
              {data._type === "Type" ? data.code + " / " : ""}
              {data.label}
              {data.name}{" "}
              {
                <>
                  <span className="ml-4 ">
                    <Button
                      icon="pi pi-plus"
                      className="p-button-rounded p-button-secondary p-button-text"
                      aria-label="Add Item"
                      onClick={() => {
                        setSelectedNodeKey(data.key);
                        setSelectedNodeId(data._id.low);
                        setSelectedNodeType(data._type);
                        setAddDia(true);
                        setShowContainer(true);
                        if (data._type !== "TypeTree" && data._type !== "TypeInfo" && data._type !== "Type") {
                          setAddDia(true);
                          setContainerType("TypeInfo");
                          setShowForm(true);
                        }
                        console.log(data);
                      }}
                      title={t("Add Item")}
                    />

                    <Button
                      icon="pi pi-pencil"
                      className="p-button-rounded p-button-secondary p-button-text"
                      aria-label="Edit Item"
                      onClick={() => {
                        setSelectedNodeKey(data.key);
                        setSelectedNodeId(data._id.low);
                        setSelectedNodeType(data._type);
                        setContainerType(data._type);
                        setSelectedNodeData(data);
                        setIsUpdate(true);
                        setEditDia(true);
                        setShowForm(true);
                      }}
                      title={t("Edit Item")}
                    />
                    <Button
                      icon="pi pi-trash"
                      className="p-button-rounded p-button-secondary p-button-text"
                      aria-label="Delete"
                      onClick={() => {
                        setSelectedNodeKey(data.key);
                        setSelectedNodeId(data._id.low);
                        setSelectedNodeType(data._type);
                        setDelDia(true);
                      }}
                      title={t("Delete")}
                    />

                    <Button
                      icon="pi pi-file-edit"
                      className="p-button-rounded p-button-secondary p-button-text"
                      onClick={() => {
                        const type = data._type || "";
                        console.log(data);

                        getTaskInfo(data._id.low);
                      }}
                      title={t("Edit Properties")}
                    />

                    {/* <Button
                      icon="pi pi-eye"
                      className="p-button-rounded p-button-secondary p-button-text"
                      aria-label="Display Item"
                      onClick={() => {
                        setSelectedNodeKey(data.key);
                        setDisplay(true);
                        setDisplayKey(data.key);
                      }}
                      title={t("View Data")}
                    /> */}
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

export default TaskTypeTree;
