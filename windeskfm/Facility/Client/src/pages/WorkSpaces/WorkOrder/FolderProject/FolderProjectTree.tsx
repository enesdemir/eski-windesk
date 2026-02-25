import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { ContextMenu } from "primereact/contextmenu";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { TreeTable } from "primereact/treetable";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { createSearchParams, useNavigate, useParams, useSearchParams } from "react-router-dom";

import { useAppSelector } from "@/app/hook";
import { useAppDispatch } from "@/app/hook";
import { setWorkSpaceTree } from "../../../../features/workSpaceTreeData/workSpaceTreeDataSlice";
import useToast from "@/hooks/useToast";
import WorkSpaceService from "@/services/workspace";
import FolderForm from "./forms/FolderForm";
import ProjectForm from "./forms/ProjectForm";
import { convertToLocalDateTimeFromUTCObjectTime } from "@/utils/timezone.utils";

const workSpaceChildrenTypeEn = [
  { name: "Folder", code: "Folder" },
  { name: "Project", code: "Project" },
];

const workSpaceChildrenTypeTr = [
  { name: "Klasör", code: "Folder" },
  { name: "Proje", code: "Project" },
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
  code?: string;
  nodeType?: string;
  _type?: string;
}
interface IProps {
  selectedWorkspaceId?: any;
  refresh?: boolean;
  setRefresh?: any;
  setRefreshImmediately?: any;
  setRefreshThisPage?: any;
}

const FolderProjectTree = ({ selectedWorkspaceId, refresh, setRefresh, setRefreshThisPage }: IProps) => {
  const [selectedNode, setSelectedNode] = useState<any>([]);
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [selectedNodeId, setSelectedNodeId] = useState<any>("");
  const [selectedNodeData, setSelectedNodeData] = useState<Node>({} as Node);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<Node[]>([]);
  const [addDia, setAddDia] = useState(false);
  const [editDia, setEditDia] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const cm: any = React.useRef(null);
  const navigate = useNavigate();
  const auth = useAppSelector((state) => state.auth);
  // const [realm, setRealm] = useState(auth.auth.realm);
  const [selectedFacilityType, setSelectedFacilityType] = useState<string | undefined>("");
  const [selectedNodeType, setSelectedNodeType] = useState<any>("");
  const [submitted, setSubmitted] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [display, setDisplay] = useState(false);
  const [displayKey, setDisplayKey] = useState("");
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);
  const [containerType, setContainerType] = useState<string | undefined>("");
  const [showContainer, setShowContainer] = useState<boolean>(false);
  const [showForm, setShowForm] = useState<boolean>(false);
  const dispatch = useAppDispatch();
  const params = useParams();
  const [expandedKeys, setExpandedKeys] = useState({});
  const [globalFilter, setGlobalFilter] = useState("");

  const menu = [
    {
      label: t("Add Item"),
      icon: "pi pi-plus",
      command: () => {
        setSelectedFacilityType(undefined);
        setAddDia(true);
      },
    },
    {
      label: t("Edit Item"),
      icon: "pi pi-pencil",
      command: () => {
        let key = selectedNodeKey;
        setIsUpdate(true);
        setEditDia(true);
      },
    },
    {
      label: t("Show Details"),
      icon: "pi pi-table",
      command: () => {
        navigate({
          pathname: `/folderproject/${selectedNode?._id.low}`,
          search: createSearchParams({
            id: selectedNode?._id?.low,
            name: selectedNode?.name,
            wsId: selectedWorkspaceId,
            type: selectedNodeType,
          }).toString(),
        });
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

  const menuRoot = [
    {
      label: t("Add Item"),
      icon: "pi pi-plus",
      command: () => {
        setSelectedFacilityType(undefined);
        setAddDia(true);
      },
    },
  ];

  // const fixNodes = (nodes: Node[]) => {
  //   if (!nodes || nodes.length === 0) {
  //     return;
  //   }
  //   for (let i of nodes) {
  //     fixNodes(i.children);
  //     if (i._type === "Folder") {
  //       i.icon = "pi pi-fw pi-folder";
  //     }
  //     if (i._type === "Project") {
  //       i.icon = "pi pi-fw pi-file";
  //     }
  //   }
  // };

  const handleFormSubmit = () => {
    getWorkSpaceTree();
  };

  const getWorkSpaceTree = () => {
    let id = params.id;
    setLoading(true);
    WorkSpaceService.getWorkSpaceWithChildren(id)
      .then((response) => {
        let nodes = response.data.root;
        setLabelToNodes([nodes]);
        setExpandedKeys((prev) => ({ ...prev, [nodes.key]: true }));
        //fixNodes([nodes]);
        setData([nodes]);
        setLoading(false);
        dispatch(setWorkSpaceTree(response.data.root));
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };
  const setLabelToNodes = (nodes: any) => {
    nodes.forEach((node: any) => {
      if (node._type === "Folder") {
        node.icon = "pi pi-fw pi-folder";
      }
      if (node._type === "Project") {
        node.icon = "pi pi-fw pi-file";
      }
      node.data = {
        name: node.name,
        description: node.description || "",
        updatedAt: node.updatedAt
          ? new Date(
              node.updatedAt.year.low,
              node.updatedAt.month.low - 1, // JavaScript months are 0-indexed
              node.updatedAt.day.low,
              node.updatedAt.hour.low,
              node.updatedAt.minute.low,
              node.updatedAt.second.low,
            ).toISOString()
          : "",
        _type: node._type,
      };

      if (node.children?.length) {
        setLabelToNodes(node.children);
      }
    });
  };
  useEffect(() => {
    getWorkSpaceTree();
  }, []);

  const deleteItem = () => {
    if (selectedNodeType === "Folder") {
      setLoading(true);
      WorkSpaceService.removeFolder(selectedNodeId)
        .then(() => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Folder Deleted"),
            life: 3000,
          });
          getWorkSpaceTree();
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    } else if (selectedNodeType === "Project") {
      setLoading(true);
      WorkSpaceService.removeProject(selectedNodeId)
        .then(() => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Project Deleted"),
            life: 3000,
          });
          getWorkSpaceTree();
          setLoading(false);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setLoading(false);
        });
    } else return;
  };

  const actionBodyTemplate = (rowData: any) => {
    return (
      <React.Fragment>
        <Button
          icon="pi pi-plus"
          className="p-button-rounded p-button-secondary p-button-text"
          aria-label="Add Item"
          onClick={() => {
            setSelectedNodeKey(rowData.key);
            setSelectedNodeId(rowData._id.low);
            setSelectedNodeType(rowData._type);
            setAddDia(true);
            setShowContainer(true);
          }}
          title={t("Add Item")}
        />

        {rowData._type === "Folder" || rowData._type === "Project" ? (
          <>
            <Button
              icon="pi pi-pencil"
              className="p-button-rounded p-button-secondary p-button-text"
              aria-label="Edit Item"
              onClick={() => {
                setSelectedNodeKey(rowData.key);
                setSelectedNodeId(rowData._id.low);
                setSelectedNodeType(rowData._type);
                setContainerType(rowData._type);
                setSelectedNodeData(rowData);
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
                setSelectedNodeKey(rowData.key);
                setSelectedNodeId(rowData._id.low);
                setSelectedNodeType(rowData._type);
                setDelDia(true);
              }}
              title={t("Delete")}
            />
            <Button
              icon="pi pi-external-link"
              className="p-button-rounded p-button-secondary p-button-text"
              aria-label={t("Show Details")}
              onClick={() => {
                navigate({
                  pathname: `/folderproject/${rowData?._id.low}`,
                  search: createSearchParams({
                    id: rowData?._id?.low,
                    name: rowData?.name,
                    wsId: selectedWorkspaceId,
                    type: rowData._type || "", //"Folder" or "Project"
                    folderProjectType: rowData?.folderType || "Asset", //"Asset" or "Facility"
                  }).toString(),
                });
              }}
              title={t("Select")}
            />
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

  const updateDateTemplate = (rowData: any) => {
    return <span>{rowData?.updatedAt ? convertToLocalDateTimeFromUTCObjectTime(rowData?.updatedAt) : "-"}</span>;
  };

  return (
    <div className="container">
      {(() => {
        if (selectedNodeType === "WorkSpace") {
          return <ContextMenu model={menuRoot} ref={cm} />;
        } else {
          return <ContextMenu model={menu} ref={cm} />;
        }
      })()}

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
        header={t("Add New Item")}
        visible={showContainer}
        style={{
          width: "30vw",
        }}
        onHide={() => {
          setShowContainer(false);
        }}
      >
        <div className="field">
          <h5 style={{ marginBottom: "0.5em" }}>{t("Container Type")}</h5>
          <Dropdown
            value={containerType}
            options={
              language === "en"
                ? workSpaceChildrenTypeEn
                : language === "tr"
                  ? workSpaceChildrenTypeTr
                  : workSpaceChildrenTypeEn
            }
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

      {(addDia === true || editDia === true) &&
      (containerType === "Folder" || containerType === "Bina") &&
      showForm === true ? (
        <FolderForm
          selectedNodeType={selectedNodeType}
          selectedNodeData={selectedNodeData}
          containerType={containerType}
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          selectedNodeId={selectedNodeId}
          addDia={addDia}
          editDia={editDia}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          setSelectedNodeType={setSelectedNodeType}
          setContainerType={setContainerType}
          setShowContainer={setShowContainer}
          setShowForm={setShowForm}
          handleFormSubmit={handleFormSubmit}
          loading={loading}
          setLoading={setLoading}
        />
      ) : null}

      {(addDia === true || editDia === true) &&
      (containerType === "Project" || containerType === "Blok") &&
      showForm === true ? (
        <ProjectForm
          selectedNodeType={selectedNodeType}
          selectedNodeData={selectedNodeData}
          containerType={containerType}
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeKey={selectedNodeKey}
          selectedNodeId={selectedNodeId}
          addDia={addDia}
          editDia={editDia}
          setAddDia={setAddDia}
          setEditDia={setEditDia}
          setSelectedNodeType={setSelectedNodeType}
          setContainerType={setContainerType}
          setShowContainer={setShowContainer}
          setShowForm={setShowForm}
          handleFormSubmit={handleFormSubmit}
          loading={loading}
          setLoading={setLoading}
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
      ></Dialog>

      <div className="field">
        <TreeTable
          globalFilter={globalFilter}
          header={header}
          filterMode="strict"
          value={data}
          expandedKeys={expandedKeys}
          onToggle={(e) => {
            setExpandedKeys(e.value);
          }}
          resizableColumns
          showGridlines
          tableStyle={{ minWidth: "50rem" }}
          loading={loading}
          emptyMessage={t("No results found")}
        >
          <Column
            field="name"
            header={t("Name")}
            expander
            body={(node) => (
              <>
                <i
                  className={
                    node?._type === "Folder"
                      ? "pi pi-fw pi-folder"
                      : node?._type === "Project"
                        ? "pi pi-fw pi-briefcase"
                        : "pi pi-fw pi-file"
                  }
                  style={{ marginRight: "5px" }}
                ></i>
                {node.name}
              </>
            )}
          />
          <Column field="_type" header={t("Type")}></Column>
          <Column field="description" header={t("Description")}></Column>
          <Column
            field="updatedAt"
            body={updateDateTemplate}
            header={t("Updated At")}
            style={{ width: "10%" }}
          ></Column>
          <Column
            body={actionBodyTemplate}
            bodyStyle={{ textAlign: "center", overflow: "visible" }}
            exportable={false}
            style={{ width: "12rem" }}
            filter={false}
          />
        </TreeTable>
      </div>
    </div>
  );
};

export default FolderProjectTree;
