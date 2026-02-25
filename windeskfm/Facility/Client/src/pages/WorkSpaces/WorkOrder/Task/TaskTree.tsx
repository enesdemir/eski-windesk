import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { ContextMenu } from "primereact/contextmenu";
import { Dialog } from "primereact/dialog";
import { InputText } from "primereact/inputtext";
import { ListBox } from "primereact/listbox";
import { SelectButton } from "primereact/selectbutton";
import { TreeTable } from "primereact/treetable";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";

import Kanban from "../../../../components/Kanban";
import useToast from "../../../../hooks/useToast";
import TaskService from "../../../../services/tasks";
import TypeBuilder from "./DynamicForm/FormCreate/TypeBuilder";
import AddForm from "./components/AddForm";
import OpenForm from "./components/OpenForm";
import EditTaskForm from "./forms/FaultTask/EditTaskForm";
import TaskTypeForm from "./forms/TaskTypeForm";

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
  id: string;
  icon?: string;
  label?: string;
  labels: string[];
  parentId?: string;
  className?: string;
  code?: string;
  nodeType?: string;
  _type?: string;
  hasType?: boolean;
  typeId: string;
}

interface Params {
  refresh?: boolean;
  setRefresh?: any;
  setRefreshImmediately?: any;
  setRefreshThisPage?: any;
}

const TaskTree = React.forwardRef(({ refresh, setRefreshThisPage }: Params, ref: React.Ref<any>) => {
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [selectedNodeId, setSelectedNodeId] = useState<any>("");
  const [selectedNodeData, setSelectedNodeData] = useState<Node>({} as Node);
  const [selectedFormData, setSelectedFormData] = useState<any>({ formId: "", formCode: "", formName: "" });
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Node[]>([]);
  const [taskFormList, setTaskFormList] = useState<any>([]);
  const [loadedNodeId, setLoadedNodeId] = useState<any>({});
  const [loadedNodeKey, setLoadedNodeKey] = useState<any>({});
  const [addDia, setAddDia] = useState(false);
  const [editDia, setEditDia] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [taskFormDia, setTaskFormDia] = useState<boolean>(false);
  // const [selectedNodeType, setSelectedNodeType] = useState<any>("");
  const [selectedNodeLabel, setSelectedNodeLabel] = useState<any>([]);
  const [submitted, setSubmitted] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showOpenForm, setShowOpenForm] = useState(false);
  const [showTypeBuilder, setShowTypeBuilder] = useState(false);
  const [showTaskTypeForm, setShowTaskTypeForm] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState({});
  const [searchParams] = useSearchParams();
  const cm: any = React.useRef(null);
  const cmTask: any = React.useRef(null);
  const menuFormEditForTask: any = React.useRef(null);
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [typeCode, setTypeCode] = useState<string>("");
  const [typeName, setTypeName] = useState<string>("");
  const [typeFormCode, setTypeFormCode] = useState<string>("");
  const [typeFormName, setTypeFormName] = useState<string>("");
  const [typeProperties, setTypeProperties] = useState<any>([]);
  const [showTaskInformation, setShowTaskInformation] = useState<boolean>(false);
  const [globalFilter, setGlobalFilter] = useState("");
  const [workSpaceId, setWorkSpaceId] = useState<any>();
  const [selectedTaskView, setSelectedTaskView] = useState("List");

  const menu = [
    {
      label: t("Add Task"),
      icon: "pi pi-plus",
      command: () => {
        // setAddDia(true);
        setShowTaskTypeForm(true);
      },
    },
  ];

  const menuTask = [
    {
      label: t("Add Task"),
      icon: "pi pi-plus",
      command: () => {
        // setAddDia(true);
        setShowTaskTypeForm(true);
      },
    },
    {
      label: t("Edit Task"),
      icon: "pi pi-pencil",
      command: () => {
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

  const menuFormEdit = [
    {
      label: t("Add Form"),
      command: () => {
        setShowAddForm(true);
      },
    },
    {
      label: t("Open Form"),
      command: () => {
        // setShowOpenForm(true);
        let params = {
          label: ["Task"],
          identifier: selectedNodeId,
        };
        TaskService.findTaskFormList(params)
          .then((response) => {
            let responseData = response.data;

            if (responseData.children && responseData.children.length > 0) {
              let temp = response.data.children.map((item: any) => {
                console.log(item);

                return {
                  formName: item.name,
                  formCode: item.referenceId,
                  formId: item.formId,
                };
              });
              setTaskFormList(temp);
            } else {
              setTaskFormList([]);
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
        setTaskFormDia(true);
      },
    },
    {
      label: t("Change Form"),
      command: () => {
        console.log("Change Form");
      },
    },
    {
      label: t("Delete Form"),
      command: () => {
        console.log("Delete Form");
      },
    },
  ];

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      if (i.labels.includes("Folder")) {
        i.icon = "pi pi-fw pi-folder";
      }
      if (i.labels.includes("Project")) {
        i.icon = "pi pi-fw pi-file";
      }
      if (i.labels.includes("Task")) {
        i.icon = "pi pi-fw pi-cog";
      }
    }
  };

  const getTaskTree = () => {
    setLoading(true);
    let id = searchParams.get("id");
    let label = searchParams.get("type");

    let params = {
      id: id,
      leafType: "",
      rootLabels: [label],
    };

    TaskService.findWorkSpaceTasksWithLazyLoading(params)
      .then((response) => {
        let nodes = response.data;
        setExpandedKeys((prev) => ({ ...prev, [nodes.key]: true }));
        fixNodes([nodes]);
        setLabelToNodes([nodes]);
        setData([nodes]);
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
  const setLabelToNodes = (nodes: any) => {
    nodes.forEach((node: any) => {
      node.data = {
        name: node.name,
        description: node.description || "",
        updatedAt: node.updatedAt || "",
        labels: node.labels[0],
      };
      if (node.children?.length) {
        setLabelToNodes(node.children);
      }
    });
  };
  const loadOnExpand = (event: any) => {
    if (!event.node.children) {
      let params = {
        id: event.node.id.toString(),
        leafType: "",
        rootLabels: event.node.labels,
      };

      setLoading(true);
      TaskService.findWorkSpaceTasksWithLazyLoading(params)
        .then((res) => {
          setLabelToNodes([res.data]);
          setLoadedNodeId((prev: any) => {
            for (const item of res.data.children) {
              prev[item.id] = prev[event.node.id] ? [...prev[event.node.id], event.node.id] : [event.node.id];
            }

            return prev;
          });

          setLoadedNodeKey((prev: any) => {
            for (const item of res.data.children) {
              prev[item.key] = prev[event.node.key] ? [...prev[event.node.key], event.node.key] : [event.node.key];
            }

            return prev;
          });

          event.node.children = res.data.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
            icon:
              (child.labels.includes("Folder") && "pi pi-fw pi-folder") ||
              (child.labels.includes("Project") && "pi pi-fw pi-file") ||
              (child.labels.includes("Task") && "pi pi-fw pi-cog"),
          }));
          setData([...data]);
          setExpandedKeys((prev) => ({ ...prev, [event.node.key]: true }));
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
    }
  };

  const rollBack = async (id?: any, dragingNode?: any, key?: any, dragingNodeKey?: any) => {
    setLoading(true);

    const tempKey = key ? (loadedNodeKey[key] ? [...loadedNodeKey[key], key] : [key]) : loadedNodeKey[selectedNodeKey];

    const tempId = id ? (loadedNodeId[id] ? [...loadedNodeId[id], id] : [id]) : loadedNodeId[selectedNodeId];

    let params = {
      path: tempId,
      id: searchParams.get("id"),
      label: searchParams.get("type"),
    };

    TaskService.findTasksWithLazyLoadingByPath(params)
      .then((res) => {
        let nodes = res.data;
        setLabelToNodes([nodes]);
        fixNodes([nodes]);
        setData([res.data]);
        if (id && dragingNode) {
          setLoadedNodeId((prev: any) => ({ ...prev, [dragingNode]: tempId }));
        }
        if (key && dragingNodeKey) {
          setLoadedNodeKey((prev: any) => ({
            ...prev,
            [dragingNodeKey]: tempKey,
          }));
        }
        setExpandedKeys((prev: any) => {
          prev = {
            [res.data.key]: true,
          };
          for (let item of tempKey) {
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
    setLoading(false);
  };

  useEffect(() => {
    setRefreshThisPage();
    setWorkSpaceId(searchParams.get("wsId"));
  }, [searchParams.get("id")]);

  useEffect(() => {
    if (refresh) {
      getTaskTree();
    }
  }, [refresh]);

  // const getTaskInfo = (taskId: any) => {
  //   // setShowTaskInformation(true);
  //   // TaskService.nodeInfo(taskId)
  //   //   .then((response) => {
  //   //     console.log(response.data);
  //   //     let params = {
  //   //       label: ["Tasks"],
  //   //       code: response.data.formCode,
  //   //     };
  //   //     setTypeFormCode(response.data.formCode);
  //   //     setTypeProperties(response.data.children);
  //   //     setTypeFormName(`${response.data.tasktypeName} - ${response.data.name}`);
  //   //     FormTreeService.taskTypeFormControl(params)
  //   //       .then((res) => {
  //   //         console.log(res.data);
  //   //         console.log(typeof res.data);
  //   //         if (typeof res.data === "string") {
  //   //           setShowTypeBuilder(true);
  //   //         } else {
  //   //           setShowTaskInformation(true);
  //   //         }
  //   //       })
  //   //       .catch((err) => {
  //   //         toast?.current?.show({
  //   //           severity: "error",
  //   //           summary: t("Error"),
  //   //           detail: err.response ? err.response.data.message : err.message,
  //   //           life: 3000,
  //   //         });
  //   //       });
  //   //   })
  //   //   .catch((err) => {
  //   //     toast?.current?.show({
  //   //       severity: "error",
  //   //       summary: t("Error"),
  //   //       detail: err.response ? err.response.data.message : err.message,
  //   //       life: 3000,
  //   //     });
  //   //   });
  // };

  const deleteItem = () => {
    // if (selectedNodeType === "Folder") {
    //   WorkSpaceService.removeFolder(selectedNodeId)
    //     .then(() => {
    //       toast?.current?.show({
    //         severity: "success",
    //         summary: t("Successful"),
    //         detail: t("Folder Deleted"),
    //         life: 3000,
    //       });
    //       getTaskTree();
    //     })
    //     .catch((err) => {
    //       toast?.current?.show({
    //         severity: "error",
    //         summary: t("Error"),
    //         detail: err.response ? err.response.data.message : err.message,
    //         life: 3000,
    //       });
    //     });
    // } else if (selectedNodeType === "Project") {
    //   WorkSpaceService.removeProject(selectedNodeId)
    //     .then(() => {
    //       toast?.current?.show({
    //         severity: "success",
    //         summary: t("Successful"),
    //         detail: t("Project Deleted"),
    //         life: 3000,
    //       });
    //       getTaskTree();
    //     })
    //     .catch((err) => {
    //       toast?.current?.show({
    //         severity: "error",
    //         summary: t("Error"),
    //         detail: err.response ? err.response.data.message : err.message,
    //         life: 3000,
    //       });
    //     });
    // } else return;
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
    //       life: 3000,
    //     });
    //     getFacilityStructure();
    //   });
  };

  // const dragConfirm = (dragId: string, dropId: string) => {
  //   confirmDialog({
  //     message: t("Are you sure you want to move?"),
  //     header: t("Move Confirmation"),
  //     icon: "pi pi-exclamation-triangle",
  //     accept: () => {
  //       setLoading(true);
  //       dragDropUpdate(dragId, dropId);
  //     },
  //     reject: () => {
  //       setLoading(true);
  //       getTaskTree();
  //     },
  //   });
  // };

  // const showSuccess = (detail: string) => {
  //   toast?.current?.show({
  //     severity: "success",
  //     summary: t("Successful"),
  //     detail: t(detail),
  //     life: 3000,
  //   });
  // };

  // const renderFooterAdd = () => {
  //   return (
  //     <div>
  //       <Button
  //         label={t("Cancel")}
  //         icon="pi pi-times"
  //         onClick={() => {
  //           setAddDia(false);
  //         }}
  //         className="p-button-text"
  //       />
  //       <Button
  //         label={t("Add")}
  //         icon="pi pi-check"
  //         onClick={() => {
  //           setSubmitted(true);
  //         }}
  //         autoFocus
  //         loading={loading}
  //       />
  //     </div>
  //   );
  // };

  const actionBodyTemplate = (rowData: any) => {
    return (
      <React.Fragment>
        {/* {!rowData.labels.includes("Task") ? (
          <Button
            icon="pi pi-plus"
            className="p-button-rounded p-button-secondary p-button-text"
            aria-label="Add Item"
            onClick={() => {
              setSelectedNodeKey(rowData.key);
              setSelectedNodeId(rowData.id);
              setSelectedNodeLabel(rowData.labels);
              setSelectedNodeData(rowData);
              // setAddDia(true);
              setShowTaskTypeForm(true);
            }}
            title={t("Add Task")}
          />
        ) : null} */}

        {rowData.labels.includes("Task") ? (
          <>
            <Button
              icon="pi pi-pencil"
              className="p-button-rounded p-button-secondary p-button-text"
              aria-label="Edit Item"
              onClick={() => {
                setSelectedNodeKey(rowData.key);
                setSelectedNodeId(rowData.id);
                setSelectedNodeLabel(rowData.labels);
                setSelectedNodeData(rowData);
                setEditDia(true);

                // getTaskInfo(rowData.id);
              }}
              title={t("Edit Task")}
            />
            <Button
              icon="pi pi-trash"
              className="p-button-rounded p-button-secondary p-button-text"
              aria-label="Delete"
              onClick={() => {
                setSelectedNodeKey(rowData.key);
                setSelectedNodeId(rowData.id);
                setSelectedNodeLabel(rowData.labels);
                setDelDia(true);
              }}
              title={t("Delete")}
            />
            {/* <Button
              icon="pi pi-book"
              className="p-button-rounded p-button-secondary p-button-text"
              aria-label={t("Show Details")}
              onClick={(event) => {
                setSelectedNodeKey(rowData.key);
                setSelectedNodeId(rowData.id);
                menuFormEditForTask.current.show(event);
              }}
              title={t("Form")}
            /> */}
          </>
        ) : null}
      </React.Fragment>
    );
  };
  const getHeader = () => {
    return (
      <div className="flex justify-content-end">
        <div className="p-input-icon-left">
          <i className="pi pi-search"></i>
          <InputText type="search" onInput={(e: any) => setGlobalFilter(e.target.value)} placeholder={t("Search")} />
        </div>
      </div>
    );
  };

  let header = getHeader();

  const taskViews = [
    { name: "List", value: "List", className: "text-xl w-8rem" },
    { name: "Calendar", value: "Calendar", className: "text-xl w-8rem" },
    { name: "Kanban", value: "Kanban", className: "text-xl w-8rem" },
  ];

  const leftContents = (
    <>
      <SelectButton
        value={selectedTaskView}
        options={taskViews}
        onChange={(e) => setSelectedTaskView(e.value)}
        optionLabel="name"
        unselectable={false}
      />
    </>
  );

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
        <Button
          label={t("Save")}
          icon="pi pi-check"
          onClick={() => {
            setSubmitted(true);
          }}
          autoFocus
          loading={loading}
        />
      </div>
    );
  };

  useEffect(() => {
    console.log("data-----------------", data);
  }, [data]);

  function formatDate(date: {
    getDate: () => any;
    getMonth: () => number;
    getFullYear: () => any;
    getHours: () => any;
    getMinutes: () => any;
  }) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");

    return `${day}.${month}.${year} ${hours}:${minutes}`;
  }
  return (
    <div className="container">
      {/* {(() => {
        if (selectedNodeType === "Folder" || selectedNodeType === "Project") {
          return <ContextMenu model={menu} ref={cm} />;
        } else if (selectedNodeType === "Task") {
          return <ContextMenu model={menuTask} ref={cm} />;
        } else return;
      })()} */}

      <ContextMenu model={menu} ref={cm} />
      <ContextMenu model={menuTask} ref={cmTask} />
      <ContextMenu model={menuFormEdit} ref={menuFormEditForTask} />

      <Dialog
        header={t("Task Form List")}
        visible={taskFormDia}
        position="top"
        style={{ width: "20vw" }}
        onHide={() => {
          setTaskFormDia(false);
          setTaskFormList([]);
        }}
      >
        {taskFormList?.length > 0 ? (
          <ListBox
            options={taskFormList}
            onChange={(e) => {
              console.log(e.value);
              // setSelectedNodeFormCode(e.value);
              setShowOpenForm(true);
              setSelectedFormData({
                formId: e.value.formId.toString(),
                formCode: e.value.formCode,
                formName: e.value.formName,
              });
            }}
            optionLabel="formName"
            // optionValue="formCode"
          />
        ) : (
          <div>
            <p>{t("This task has not form")}</p>
          </div>
        )}
      </Dialog>

      {/* <Dialog
        header={selectedNodeData?.name}
        visible={showTaskInformation}
        position={"right"}
        modal
        style={{ width: "50vw", height: "100vh" }}
        onHide={() => setShowTaskInformation(false)}
        draggable={false}
        resizable={false}
      > */}

      <Dialog
        header="Edit Task"
        visible={editDia}
        position={"right"}
        modal
        style={{ width: "50vw", height: "100vh" }}
        onHide={() => {
          setEditDia(false);
        }}
        draggable={false}
        resizable={false}
        blockScroll={true}
        footer={renderFooterEdit}
      >
        <EditTaskForm
          selectedNodeLabel={selectedNodeLabel}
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
          setSelectedNodeLabel={setSelectedNodeLabel}
          rollBack={(id: string, key: string) => rollBack(selectedNodeId, id, selectedNodeKey, key)}
          taskData={data}
          showTaskInformation={showTaskInformation}
          setShowTaskInformation={setShowTaskInformation}
          workSpaceId={workSpaceId}
          loading={loading}
          setLoading={setLoading}
        />
      </Dialog>

      {/* </Dialog> */}

      {showAddForm === true ? (
        <AddForm
          selectedNodeId={selectedNodeId}
          selectedNodeKey={selectedNodeKey}
          showAddForm={showAddForm}
          setShowAddForm={setShowAddForm}
          getTaskTree={getTaskTree}
          rollBack={(id: string, key: string) => rollBack(selectedNodeId, id, selectedNodeKey, key)}
        />
      ) : null}

      {showOpenForm === true ? (
        <OpenForm
          selectedNodeId={selectedNodeId}
          showOpenForm={showOpenForm}
          setShowOpenForm={setShowOpenForm}
          selectedFormData={selectedFormData}
        />
      ) : null}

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

      {showTaskTypeForm === true && (
        <TaskTypeForm showTaskTypeForm={showTaskTypeForm} setShowTaskTypeForm={setShowTaskTypeForm} />
      )}

      {/* {addTemplateDia === true ?
        <WorkSpaceTemplate
          setAddTemplateDia={setAddTemplateDia}
          setWorkSpaceAddFormDia={setWorkSpaceAddFormDia}
        />
        : null
      } */}

      {showTypeBuilder === true ? (
        <TypeBuilder
          setShowTypeBuilder={setShowTypeBuilder}
          showTypeBuilder={showTypeBuilder}
          typeCode={typeCode}
          typeName={typeName}
          typeProperties={typeProperties}
          typeFormCode={typeFormCode}
          typeFormName={typeFormName}
          // getWorkSpaces={getWorkSpaces}
        />
      ) : null}

      {selectedTaskView === "Kanban" && (
        <div className="py-4">
          <Kanban />
        </div>
      )}

      {selectedTaskView === "List" && (
        <div className="field">
          <TreeTable
            globalFilter={globalFilter}
            header={header}
            filterMode="strict"
            value={data}
            onExpand={loadOnExpand}
            expandedKeys={expandedKeys}
            onToggle={(e) => {
              setExpandedKeys(e.value);
            }}
            resizableColumns
            showGridlines
            tableStyle={{ minWidth: "50rem" }}
          >
            <Column
              field="name"
              header={t("Name")}
              expander
              body={(node) => (
                <>
                  <i className={node.icon} style={{ marginRight: "5px" }}></i>
                  {node.name}
                </>
              )}
            />
            <Column field="labels" header={t("Type")}></Column>
            <Column field="description" header={t("Description")}></Column>
            <Column
              field="updatedAt"
              header={t("Updated At")}
              body={(rowData) => formatDate(new Date(rowData.updatedAt))}
            ></Column>
            {/* <Column
              body={actionBodyTemplate}
              bodyStyle={{ textAlign: "center", overflow: "visible" }}
              exportable={false}
              style={{ width: "12rem" }}
              filter={false}
            /> */}
          </TreeTable>
          {/*<Tree*/}
          {/*  loading={loading}*/}
          {/*  value={data}*/}
          {/*  onExpand={loadOnExpand}*/}
          {/*  expandedKeys={expandedKeys}*/}
          {/*  onToggle={(e) => {*/}
          {/*    setExpandedKeys(e.value);*/}
          {/*  }}*/}
          {/*  dragdropScope="-"*/}
          {/*  contextMenuSelectionKey={selectedNodeKey ? selectedNodeKey : ""}*/}
          {/*  onContextMenuSelectionChange={(event: any) => {*/}
          {/*    setSelectedNodeKey(event.value);*/}
          {/*  }}*/}
          {/*  onContextMenu={(event: any) => {*/}
          {/*    setSelectedNodeLabel(event.node.labels);*/}
          {/*    setSelectedNodeId(event.node.id);*/}
          {/*    setSelectedNodeData(event.node);*/}

          {/*    if (event.node.labels.includes("Folder")) {*/}
          {/*      cm.current.show(event.originalEvent);*/}
          {/*    } else if (event.node.labels.includes("Project")) {*/}
          {/*      cm.current.show(event.originalEvent);*/}
          {/*    } else if (event.node.labels.includes("Task")) {*/}
          {/*      cmTask.current.show(event.originalEvent);*/}
          {/*    } else {*/}
          {/*      cm.current.show(event.originalEvent);*/}
          {/*    }*/}
          {/*  }}*/}
          {/*  onDragDrop={(event: any) => {*/}
          {/*    if (event.value.length > 1) {*/}
          {/*      toast?.current?.show({*/}
          {/*        severity: "error",*/}
          {/*        summary: t("Error"),*/}
          {/*        detail: t("You can't drag here."),*/}
          {/*        life: 3000,*/}
          {/*      });*/}
          {/*      return;*/}
          {/*    }*/}
          {/*    dragConfirm(event.dragNode.id, event.dropNode.id);*/}
          {/*  }}*/}
          {/*  filter*/}
          {/*  filterBy="label,name,description,tag,key"*/}
          {/*  filterPlaceholder={t("Search")}*/}
          {/*  filterMode="strict"*/}
          {/*  nodeTemplate={(data: Node, options) => (*/}
          {/*    <span className="flex align-items-center font-bold">*/}
          {/*      {data.code ? data.code + " / " : ""}*/}
          {/*      {data.label}*/}
          {/*      {data.name}{" "}*/}
          {/*      {*/}
          {/*        <>*/}
          {/*          <span className="ml-4 ">*/}
          {/*            {data.labels.includes("Folder") ||*/}
          {/*            data.labels.includes("Project") ||*/}
          {/*            data.labels.includes("Task") ? (*/}
          {/*              <Button*/}
          {/*                icon="pi pi-plus"*/}
          {/*                className="p-button-rounded p-button-secondary p-button-text"*/}
          {/*                aria-label="Add Item"*/}
          {/*                onClick={() => {*/}
          {/*                  setSelectedNodeKey(data.key);*/}
          {/*                  setSelectedNodeId(data.id);*/}
          {/*                  setSelectedNodeLabel(data.labels);*/}
          {/*                  setAddDia(true);*/}
          {/*                }}*/}
          {/*                title={t("Add Task")}*/}
          {/*              />*/}
          {/*            ) : null}*/}

          {/*            {data.labels.includes("Task") ? (*/}
          {/*              <>*/}
          {/*                <Button*/}
          {/*                  icon="pi pi-pencil"*/}
          {/*                  className="p-button-rounded p-button-secondary p-button-text"*/}
          {/*                  aria-label="Edit Item"*/}
          {/*                  onClick={() => {*/}
          {/*                    setSelectedNodeKey(data.key);*/}
          {/*                    setSelectedNodeId(data.id);*/}
          {/*                    setSelectedNodeLabel(data.labels);*/}
          {/*                    setSelectedNodeData(data);*/}
          {/*                    // setEditDia(true);*/}

          {/*                    getTaskInfo(data.id);*/}
          {/*                  }}*/}
          {/*                  title={t("Edit Task")}*/}
          {/*                />*/}
          {/*                <Button*/}
          {/*                  icon="pi pi-trash"*/}
          {/*                  className="p-button-rounded p-button-secondary p-button-text"*/}
          {/*                  aria-label="Delete"*/}
          {/*                  onClick={() => {*/}
          {/*                    setSelectedNodeKey(data.key);*/}
          {/*                    setSelectedNodeId(data.id);*/}
          {/*                    setSelectedNodeLabel(data.labels);*/}
          {/*                    setDelDia(true);*/}
          {/*                  }}*/}
          {/*                  title={t("Delete")}*/}
          {/*                />*/}
          {/*                <Button*/}
          {/*                  icon="pi pi-book"*/}
          {/*                  className="p-button-rounded p-button-secondary p-button-text"*/}
          {/*                  aria-label="Show Details"*/}
          {/*                  onClick={(event) => {*/}
          {/*                    setSelectedNodeKey(data.key);*/}
          {/*                    setSelectedNodeId(data.id);*/}
          {/*                    menuFormEditForTask.current.show(event);*/}

          {/*                    // let params = {*/}
          {/*                    //   label: ["Task"],*/}
          {/*                    //   identifier: data.id,*/}
          {/*                    // };*/}

          {/*                    // TaskService.taskFormInfo(params)*/}
          {/*                    //   .then(async (response) => {*/}
          {/*                    //     let hasType = await response.data.hasType;*/}
          {/*                    //     let typeId = await response.data.typeId;*/}

          {/*                    //     data = {*/}
          {/*                    //       ...data,*/}
          {/*                    //       hasType: hasType,*/}
          {/*                    //       typeId: typeId*/}
          {/*                    //     };*/}
          {/*                    //     setSelectedNodeData(data);*/}

          {/*                    //     if (hasType === false) {*/}
          {/*                    //       setSelectedNodeKey(data.key);*/}
          {/*                    //       setSelectedNodeId(data.id);*/}
          {/*                    //       setShowAddForm(true);*/}
          {/*                    //     } else {*/}
          {/*                    //       menuFormEditForTask.current.show(event);*/}
          {/*                    //     }*/}

          {/*                    //   })*/}
          {/*                    //   .catch((err) => {*/}
          {/*                    //     toast?.current?.show({*/}
          {/*                    //       severity: "error",*/}
          {/*                    //       summary: t("Error"),*/}
          {/*                    //       detail: err.response ? err.response.data.message : err.message,*/}
          {/*                    //       life: 3000,*/}
          {/*                    //     });*/}
          {/*                    //   });*/}
          {/*                  }}*/}
          {/*                  title={t("Form")}*/}
          {/*                />*/}
          {/*              </>*/}
          {/*            ) : null}*/}
          {/*          </span>*/}
          {/*        </>*/}
          {/*      }*/}
          {/*    </span>*/}
          {/*  )}*/}
          {/*/>*/}
        </div>
      )}
    </div>
  );
});

export default TaskTree;
