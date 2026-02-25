import { Button } from "primereact/button";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { ContextMenu } from "primereact/contextmenu";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Tree } from "primereact/tree";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router-dom";
import env from "@env";

import { useAppSelector } from "../../app/hook";
import { SignumToolbar } from "../../components/SignumComponents";
import useToast from "../../hooks/useToast";
import ClassificationsService from "../../services/classifications";
import FacilityStructureService from "../../services/facilitystructure";
import FacilityStructureLazyService from "../../services/facilitystructurelazy";
import FormTypeService from "../../services/formType";
import isPlanner from "../../utils/planner";
import DisplayNode from "./Display/DisplayNode";
import Export, { ExportType } from "./Export/Export";
import BlockForm from "./Forms/BlockForm";
import BuildingForm from "./Forms/BuildingForm";
import FloorForm from "./Forms/FloorForm";
import SpaceForm from "./Forms/SpaceForm";
import BlockFileImport from "./ImportPages/BlockFileImport";
import BuildingFileImport from "./ImportPages/BuildingFileImport";
import FloorFileImport from "./ImportPages/FloorFileImport";
import SpaceFileImport from "./ImportPages/SpaceFileImport";
import AddPlan from "./Plan/AddPlan";
import { Customers } from "@/Enums/Common/common.enum";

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
  leaf: boolean;
  architecturalCode?: string;
}

interface FormNode {
  code: string;
  name: string;
  tag: string[];
  key: string;
  hasParent?: boolean;
  hasType?: boolean;
  isActive?: boolean;
  isDeleted?: boolean;
  label: string;
  children: FormNode[];
  _type?: string;
  formTypeId?: string;
  selectable?: boolean;
  _id: {
    low: string;
    high: string;
  };
  self_id: {
    low: string;
    high: string;
  };
  labelclass: string;
  icon?: string;
}

const SetFacilityStructure = ({ hiddenToolbar }: any) => {
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [selectedNodeParent, setSelectedNodeParent] = useState<any>(null);
  const [selectedNode, setSelectedNode] = useState<any>({});
  const [expandedKeys, setExpandedKeys] = useState({});
  const [loadedNode, setLoadedNode] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [loadingUpdateSAP, setLoadingUpdateSAP] = useState(false);
  const [data, setData] = useState<Node[]>([]);
  const [canDelete, setCanDelete] = useState<boolean>(true);
  const [addDia, setAddDia] = useState(false);
  const [exportDia, setExportDia] = useState(false);
  const [planDia, setPlanDia] = useState(false);
  const [editDia, setEditDia] = useState(false);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [buildingImportDia, setBuildingImportDia] = useState<boolean>(false);
  const [blockImportDia, setBlockImportDia] = useState<boolean>(false);
  const [floorImportDia, setFloorImportDia] = useState<boolean>(false);
  const [spaceImportDia, setSpaceImportDia] = useState<boolean>(false);
  const cm: any = React.useRef(null);
  const [formData, setFormData] = useState<FormNode[]>([]);
  const [facilityType, setFacilityType] = useState<{ name: string; code: string }[]>([]);
  const [selectedFacilityType, setSelectedFacilityType] = useState<string | undefined>("");
  const [submitted, setSubmitted] = useState(false);
  const [isUpdate, setIsUpdate] = useState(false);
  const [display, setDisplay] = useState(false);
  const [displayKey, setDisplayKey] = useState("");
  const [docTypes, setDocTypes] = useState([]);
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state?.language.language);
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;

  useEffect(() => {
    ClassificationsService.getFacilityTypes("FacilityTypes")
      .then((res) => {
        setFacilityType(
          res.data.map((item: any) => ({
            name: item.name,
            code: item.nodeType,
          })),
        );
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
    ClassificationsService.findAllActiveByLabel({
      label: "FacilityDocTypes",
    }).then((res) => {
      let temp = JSON.parse(JSON.stringify([res.data.root.children[0]] || []));
      fixNodes(temp);
      temp[0].selectable = false;
      setDocTypes(temp);
    });
  }, [language]);

  const getForms = async () => {
    await FormTypeService.findOne("111").then((res) => {
      let temp = JSON.parse(JSON.stringify([res.data.root] || []));
      const iconFormNodes = (nodes: FormNode[]) => {
        if (!nodes || nodes.length === 0) {
          return;
        }
        for (let i of nodes) {
          iconFormNodes(i.children);
          if (i.hasType === true) {
            i.icon = "pi pi-fw pi-book";
            // i.selectable = true;
          }
          // else {
          //   i.selectable = false;
          // }
        }
      };
      iconFormNodes(temp);

      setFormData(temp);
    });
  };

  useEffect(() => {
    // getForms();
  }, []);

  useEffect(() => {
    if (searchParams.get("search")) {
      setSearch(searchParams.get("search") as string);
    }
  }, []);

  // const getNodeInfoAndEdit = (selectedNodeKey: string) => {
  //   FacilityStructureService.nodeInfo(selectedNodeKey)
  //     .then((res) => {
  //       setSelectedFacilityType(res.data.properties.nodeType);
  //     })
  //     .catch((err) => {
  //       toast?.current?.show({
  //         severity: "error",
  //         summary: "Error",
  //         detail: err.response ? err.response.data.message : err.message,
  //         life: 4000,
  //       });
  //     });
  // };

  const importBuilding = () => {
    setBuildingImportDia(true);
  };
  const importFloor = () => {
    setFloorImportDia(true);
  };
  const importBlock = () => {
    setBlockImportDia(true);
  };
  const importSpace = () => {
    setSpaceImportDia(true);
  };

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
        setIsUpdate(true);
        // getNodeInfoAndEdit(selectedNodeKey);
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
    {
      label: t("View Data"),
      icon: "pi pi-eye",
      command: () => {
        setDisplay(true);
        setDisplayKey(selectedNodeKey);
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
    {
      label: t("Import Building"),
      icon: "pi pi-fw pi-upload",
      command: () => {
        importBuilding();
      },
    },
  ];

  const menuBuilding = [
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
        // getNodeInfoAndEdit(selectedNodeKey);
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
    {
      label: t("View Data"),
      icon: "pi pi-eye",
      command: () => {
        setDisplay(true);
        setDisplayKey(selectedNodeKey);
      },
    },
    {
      label: t("Import Floor"),
      icon: "pi pi-fw pi-upload",
      command: () => {
        importFloor();
      },
    },
    {
      label: t("Import Space"),
      icon: "pi pi-fw pi-upload",
      command: () => {
        importSpace();
      },
    },
  ];

  const menuBlock = [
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
        // getNodeInfoAndEdit(selectedNodeKey);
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
    {
      label: t("View Data"),
      icon: "pi pi-eye",
      command: () => {
        setDisplay(true);
        setDisplayKey(selectedNodeKey);
      },
    },
  ];

  const menuFloor = [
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
        // getNodeInfoAndEdit(selectedNodeKey);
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
    {
      label: t("View Data"),
      icon: "pi pi-eye",
      command: () => {
        setDisplay(true);
        setDisplayKey(selectedNodeKey);
      },
    },
  ];

  const getFacilityStructure = async () => {
    setLoadedNode({});
    await FacilityStructureLazyService.findAll()
      .then((res) => {
        setData([res.data]);
        setExpandedKeys({ [res.data.key]: true });
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const loadOnExpand = (event: any) => {
    if (!event.node.children || event?.node?.children?.length === 0) {
      let nodeParameters: any = {};
      nodeParameters = {
        key: event.node.key,
        leafType: "Space",
        rootLabels: [event.node.nodeType],
      };

      setLoading(true);
      FacilityStructureLazyService.lazyLoadByKey(nodeParameters)
        .then((res) => {
          setLoadedNode((prev: any) => {
            for (const item of res.data.children) {
              prev[item.key] = prev[event.node.key] ? [...prev[event.node.key], event.node.key] : [event.node.key];
            }

            return prev;
          });

          event.node.children = res.data.children.map((child: any) => ({
            ...child,
            id: child.id,
            leaf: child.leaf,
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

  const rollBack = async (key?: any, dragingNode?: any) => {
    setLoading(true);

    const temp = key ? (loadedNode[key] ? [...loadedNode[key], key] : [key]) : loadedNode[selectedNodeKey];

    // console.log(temp);

    FacilityStructureLazyService.loadStructureWithPath(temp)
      .then((res) => {
        setData([res.data]);
        if (key && dragingNode) {
          setLoadedNode((prev: any) => ({ ...prev, [dragingNode]: temp }));
        }
        setExpandedKeys((prev: any) => {
          prev = {
            [res.data.key]: true,
          };
          for (let item of temp) {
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

  useEffect(() => {
    getFacilityStructure();
  }, []);

  const fixNodes = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodes(i.children);
      i.icon = "pi pi-fw pi-building";
      i.label = i.name;
    }
  };

  const fixNodesSearch = (nodes: Node[]) => {
    if (!nodes || nodes.length === 0) {
      return;
    }
    for (let i of nodes) {
      fixNodesSearch(i.children);

      if (i.children.length > 0) {
        setExpandedKeys((prev) => ({ ...prev, [i.key]: true }));
      }
    }
  };

  // const deleteItem = (key: string, selectedFacilityType: (string | undefined)[]) => {
  //   FacilityStructureService.nodeInfo(key, selectedFacilityType)
  //     .then((res) => {
  //       FacilityStructureService.remove(res.data.id, res.data.labels)
  //         .then(() => {
  //           toast?.current?.show({
  //             severity: "success",
  //             summary: t("Successful"),
  //             detail: t(`${res.data.properties.nodeType} Deleted`),
  //             life: 3000,
  //           });
  //           if (res.data.properties.nodeType === "Building") {
  //             getFacilityStructure();
  //           } else {
  //             rollBack();
  //           }
  //         })
  //         .catch((err) => {
  //           toast?.current?.show({
  //             severity: "error",
  //             summary: t("Error"),
  //             detail: err.response ? err.response.data.message : err.message,
  //             life: 3000,
  //           });
  //           rollBack();
  //         });
  //     })
  //     .catch((err) => {
  //       toast?.current?.show({
  //         severity: "error",
  //         summary: t("Error"),
  //         detail: err.response ? err.response.data.message : err.message,
  //         life: 3000,
  //       });
  //     });
  // };

  const deleteItem = () => {
    setLoading(true);
    FacilityStructureService.remove(selectedNode?.id, selectedNode?.labels)
      .then(() => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t(`${selectedNode?.nodeType} Deleted`),
          life: 3000,
        });
        setLoading(false);
        if (selectedNode?.nodeType === "Building") {
          getFacilityStructure();
        } else {
          rollBack();
        }
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
        rollBack();
      });
  };

  const dragDropUpdate = (
    dragId: string,
    dropId: string,
    key: string,
    dragingNode: string,
    labelSource: string[],
    labelTarget: string[],
  ) => {
    FacilityStructureService.relation(dragId, dropId, labelSource, labelTarget)
      .then((res) => {
        showSuccess("Structure Updated");
        // getFacilityStructure();
        rollBack(key, dragingNode);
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

  const dragConfirm = (
    dragId: string,
    dropId: string,
    key: string,
    dragingnode: string,
    labelSource: string[],
    labelTarget: string[],
  ) => {
    confirmDialog({
      message: t("Are you sure you want to move?"),
      header: t("Move Confirmation"),
      icon: "pi pi-exclamation-triangle",
      accept: () => {
        setLoading(true);
        dragDropUpdate(dragId, dropId, key, dragingnode, labelSource, labelTarget);
        setLoading(false);
      },
      reject: () => {
        // setLoading(true);
        // getFacilityStructure();
      },
    });
  };

  const showSuccess = (detail: string) => {
    toast?.current?.show({
      severity: "success",
      summary: t("Successful"),
      detail: t(detail),
      life: 3000,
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
            // setFormTypeId(undefined);
            setSelectedFacilityType(undefined);
          }}
          className="p-button-text"
        />
        <Button
          id="AddBtn"
          label={t("Add")}
          icon="pi pi-check"
          onClick={() => setSubmitted(true)}
          autoFocus
          loading={loading}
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
            // setFormTypeId(undefined);
            setTimeout(() => {
              setSelectedFacilityType(undefined);
            }, 200);
          }}
          className="p-button-text"
        />
        <Button
          id="EditSaveBtn"
          label={t("Save")}
          icon="pi pi-check"
          onClick={() => setSubmitted(true)}
          autoFocus
          loading={loading}
        />
      </div>
    );
  };

  // const renderFooterForm = () => {
  //   return (
  //     <div>
  //       <Button
  //         label="Cancel"
  //         icon="pi pi-times"
  //         onClick={() => {
  //           setFormDia(false);
  //         }}
  //         className="p-button-text"
  //       />
  //     </div>
  //   );
  // };

  const handleKeyDownSearch = async (e: any) => {
    if (e.key === "Enter") {
      e.preventDefault();
      let _searchKey = await e.target.value;
      FacilityStructureService.lazyLoadSearch(_searchKey)
        .then((response) => {
          // console.log(response.data);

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
      getFacilityStructure();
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
    <div className="container" id="ContextMenuBox">
      {(() => {
        if (canDelete === false) {
          return <ContextMenu model={menuRoot} ref={cm} id="MenuRootContextMenu" />;
        } else if (selectedFacilityType === "Building") {
          return <ContextMenu model={menuBuilding} ref={cm} id="MenuBuildingContextMenu" />;
        } else if (selectedFacilityType === "Block") {
          return <ContextMenu model={menuBlock} ref={cm} id="MenuBlockContextMenu" />;
        } else if (selectedFacilityType === "Floor") {
          return <ContextMenu model={menuFloor} ref={cm} id="MenuFloorContextMenu" />;
        } else {
          return <ContextMenu model={menu} ref={cm} id="MenuContextMenu" />;
        }
      })()}

      <ConfirmDialog
        id="DeleteConfirmationConfirmDialog"
        visible={delDia}
        onHide={() => setDelDia(false)}
        message={t("Do you want to delete?")}
        header={t("Delete Confirmation")}
        icon="pi pi-exclamation-triangle"
        acceptLabel={t("Yes")}
        rejectLabel={t("No")}
        // accept={() => deleteItem(selectedNodeKey, [selectedFacilityType])}
        accept={() => deleteItem()}
      />
      {!hiddenToolbar ? (
        <SignumToolbar
          // handleExport={() => setExportDia(true)}
          handleDownload={() => { }}
        />
      ) : null}

      <Dialog
        id="AddPlanToFloorDialog"
        header={t("Add Plan To Floor")}
        visible={planDia}
        style={{ width: "40vw" }}
        footer={() => (
          <div id="AddPlanToFloorBox">
            <Button
              id="AddPlanToFloorCancelBtn"
              label={t("Cancel")}
              icon="pi pi-times"
              onClick={() => {
                setPlanDia(false);
              }}
              className="p-button-text"
            />
            <Button
              id="AddPlanToFloorAddBtn"
              label={t("Add")}
              icon="pi pi-check"
              onClick={() => setSubmitted(true)}
              autoFocus
            />
          </div>
        )}
        onHide={() => {
          setPlanDia(false);
        }}
      >
        <AddPlan
          selectedNodeParent={selectedNodeParent}
          submitted={submitted}
          setSubmitted={setSubmitted}
          setPlanDia={setPlanDia}
          selectedNodeKey={selectedNodeKey}
          getFacilityStructure={getFacilityStructure}
        />
      </Dialog>

      <Dialog
        id="AddPlanToFloorExportDialog"
        header={t("Export")}
        visible={exportDia}
        style={{ width: "40vw" }}
        footer={() => (
          <div id="AddPlanToFloorExportBox">
            <Button
              id="AddPlanToFloorExportCancelBtn"
              label={t("Cancel")}
              icon="pi pi-times"
              onClick={() => {
                setExportDia(false);
              }}
              className="p-button-text"
            />
            <Button
              id="AddPlanToFloorExportBtn"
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
          exportType={ExportType.Space}
        />
      </Dialog>

      <Dialog
        id="AddNewItemDialog"
        header={t("Add New Item")}
        visible={addDia}
        style={{
          width: (() => {
            if (selectedFacilityType === "Building" || selectedFacilityType === "Bina") {
              return "60vw";
            } else if (selectedFacilityType === "Block" || selectedFacilityType === "Blok") {
              return "40vw";
            } else if (selectedFacilityType === "Floor" || selectedFacilityType === "Kat") {
              return "40vw";
            } else if (selectedFacilityType === "Space" || selectedFacilityType === "Alan") {
              return "60vw";
            } else {
              return "40vw";
            }
          })(),
        }}
        footer={renderFooterAdd}
        onHide={() => {
          setAddDia(false);
          setSelectedFacilityType(undefined);
        }}
      >
        <div className="field" id="FacilityTypeBox">
          <h5 style={{ marginBottom: "0.5em" }} id="FacilityTypeTitle">
            {t("Facility Type")}
          </h5>
          <Dropdown
            id="FacilityTypeDropdown"
            value={selectedFacilityType}
            options={facilityType}
            optionValue="code"
            optionLabel="name"
            onChange={(event) => setSelectedFacilityType(event.value)}
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}
          />
        </div>
        {selectedFacilityType === "Building" || selectedFacilityType === "Bina" ? (
          <BuildingForm
            selectedFacilityType={selectedFacilityType}
            submitted={submitted}
            setSubmitted={setSubmitted}
            selectedNodeKey={selectedNodeKey}
            editDia={editDia}
            getFacilityStructure={getFacilityStructure}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            isUpdate={isUpdate}
            setIsUpdate={setIsUpdate}
            setSelectedFacilityType={setSelectedFacilityType}
            setLoading={setLoading}
          />
        ) : null}
        {selectedFacilityType === "Block" || selectedFacilityType === "Blok" ? (
          <BlockForm
            selectedFacilityType={selectedFacilityType}
            submitted={submitted}
            setSubmitted={setSubmitted}
            selectedNodeKey={selectedNodeKey}
            editDia={editDia}
            getFacilityStructure={(nodeKey: string) => rollBack(selectedNodeKey, nodeKey)}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            isUpdate={isUpdate}
            setIsUpdate={setIsUpdate}
            setSelectedFacilityType={setSelectedFacilityType}
            setLoading={setLoading}
          />
        ) : null}
        {selectedFacilityType === "Floor" || selectedFacilityType === "Kat" ? (
          <FloorForm
            selectedFacilityType={selectedFacilityType}
            submitted={submitted}
            setSubmitted={setSubmitted}
            selectedNodeKey={selectedNodeKey}
            editDia={editDia}
            getFacilityStructure={(nodeKey: string) => rollBack(selectedNodeKey, nodeKey)}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            isUpdate={isUpdate}
            setIsUpdate={setIsUpdate}
            setSelectedFacilityType={setSelectedFacilityType}
            setLoading={setLoading}
          />
        ) : null}
        {selectedFacilityType === "Space" || selectedFacilityType === "Alan" ? (
          <SpaceForm
            selectedFacilityType={selectedFacilityType}
            submitted={submitted}
            setSubmitted={setSubmitted}
            selectedNodeKey={selectedNodeKey}
            editDia={editDia}
            getFacilityStructure={(nodeKey: string) => rollBack(selectedNodeKey, nodeKey)}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            isUpdate={isUpdate}
            setIsUpdate={setIsUpdate}
            setSelectedFacilityType={setSelectedFacilityType}
            setLoading={setLoading}
          />
        ) : null}

        {/* <div className="field">
          <h5 style={{ marginBottom: "0.5em" }}>Name</h5>
          <InputText
            value={name}
            onChange={(event) => setName(event.target.value)}
            style={{ width: '100%' }}
          />
        </div>
        <div className="field">
          <h5 style={{ marginBottom: "0.5em" }}>Facility Type</h5>
          <TreeSelect
            value={formTypeId}
            options={formData}
            onChange={(e) => {
              setFormTypeId(e.value);
              console.log(e);
              let nodeKey: any = e.value;
              FormTypeService.nodeInfo(nodeKey)
                .then((res) => {
                  console.log(res.data);
                  setLabels([res.data.properties.name])
                })
                .catch((err) => {
                  toast?.current?.show({
                    severity: "error",
                    summary: "Error",
                    detail: err.response ? err.response.data.message : err.message,
                    life: 2000,
                  });
                });
            }}
            filter
            placeholder="Select Type"
            style={{ width: '100%' }}
          />
        </div>
        <div className="field structureChips">
          <h5 style={{ marginBottom: "0.5em" }}>Tag</h5>
          <Chips value={tag} onChange={(e) => setTag(e.value)} style={{ width: "100%" }} />
        </div> */}
      </Dialog>
      <Dialog
        id="EditItemDialog"
        header={t("Edit Item")}
        visible={editDia}
        style={{
          width: (() => {
            if (selectedFacilityType === "Building" || selectedFacilityType === "Bina") {
              return "60vw";
            } else if (selectedFacilityType === "Block" || selectedFacilityType === "Blok") {
              return "40vw";
            } else if (selectedFacilityType === "Floor" || selectedFacilityType === "Kat") {
              return "40vw";
            } else if (selectedFacilityType === "Space" || selectedFacilityType === "Alan") {
              return "60vw";
            }
          })(),
        }}
        footer={renderFooterEdit}
        onHide={() => {
          setEditDia(false);
          setSelectedFacilityType(undefined);
        }}
      >
        <div className="field" id="FacilityTypeBox">
          <h5 style={{ marginBottom: "0.5em" }} id="FacilityTypeTitle">
            {t("Facility Type")}
          </h5>
          <Dropdown
            id="FacilityTypeDropdown"
            value={selectedFacilityType}
            options={facilityType}
            optionValue="code"
            optionLabel="name"
            disabled
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}
          />
        </div>
        {selectedFacilityType === "Building" || selectedFacilityType === "Bina" ? (
          <BuildingForm
            selectedFacilityType={selectedFacilityType}
            submitted={submitted}
            setSubmitted={setSubmitted}
            selectedNodeKey={selectedNodeKey}
            editDia={editDia}
            getFacilityStructure={getFacilityStructure}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            isUpdate={isUpdate}
            setIsUpdate={setIsUpdate}
            setSelectedFacilityType={setSelectedFacilityType}
            setLoading={setLoading}
          />
        ) : null}
        {selectedFacilityType === "Block" || selectedFacilityType === "Blok" ? (
          <BlockForm
            selectedFacilityType={selectedFacilityType}
            submitted={submitted}
            setSubmitted={setSubmitted}
            selectedNodeKey={selectedNodeKey}
            editDia={editDia}
            getFacilityStructure={rollBack}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            isUpdate={isUpdate}
            setIsUpdate={setIsUpdate}
            setSelectedFacilityType={setSelectedFacilityType}
            setLoading={setLoading}
          />
        ) : null}
        {selectedFacilityType === "Floor" || selectedFacilityType === "Kat" ? (
          <FloorForm
            selectedFacilityType={selectedFacilityType}
            submitted={submitted}
            setSubmitted={setSubmitted}
            selectedNodeKey={selectedNodeKey}
            editDia={editDia}
            getFacilityStructure={rollBack}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            isUpdate={isUpdate}
            setIsUpdate={setIsUpdate}
            setSelectedFacilityType={setSelectedFacilityType}
            setLoading={setLoading}
          />
        ) : null}
        {selectedFacilityType === "Space" || selectedFacilityType === "Alan" ? (
          <SpaceForm
            selectedFacilityType={selectedFacilityType}
            submitted={submitted}
            setSubmitted={setSubmitted}
            selectedNodeKey={selectedNodeKey}
            editDia={editDia}
            getFacilityStructure={rollBack}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            isUpdate={isUpdate}
            setIsUpdate={setIsUpdate}
            setSelectedFacilityType={setSelectedFacilityType}
            setLoading={setLoading}
          />
        ) : null}
        {/* <div className="field">
          <h5 style={{ marginBottom: "0.5em" }}>Name</h5>
          <InputText
            value={name}
            onChange={(event) => setName(event.target.value)}
            style={{ width: '100%' }}
          />
        </div>
        <div className="field">
          <h5 style={{ marginBottom: "0.5em" }}>Facility Type</h5>
          <TreeSelect
            value={formTypeId}
            options={formData}
            onChange={(e) => {
              setFormTypeId(e.value);
              let nodeKey: any = e.value;
              FormTypeService.nodeInfo(nodeKey)
                .then((res) => {
                  console.log(res.data);
                  setLabels([res.data.properties.name])
                })
                .catch((err) => {
                  toast?.current?.show({
                    severity: "error",
                    summary: "Error",
                    detail: err.response ? err.response.data.message : err.message,
                    life: 2000,
                  });
                });
            }}
            filter
            placeholder="Select Type"
            style={{ width: '100%' }}
          />
        </div>
        <div className="field structureChips">
          <h5 style={{ marginBottom: "0.5em" }}>Tag</h5>
          <Chips value={tag} onChange={(e) => setTag(e.value)} style={{ width: '100%' }} />
        </div>
        <div className="field flex">
          <h5 style={{ marginBottom: "0.5em" }}>Is Active</h5>
          <Checkbox className="ml-3" onChange={e => setIsActive(e.checked)} checked={isActive}></Checkbox>
        </div> */}
      </Dialog>

      <Dialog
        id="FormDialog"
        // header="Form"
        visible={formDia}
        style={{ width: "40vw" }}
        // footer={renderFooterForm}
        onHide={() => {
          setFormDia(false);
        }}
      >
        {/* <FormGenerate
          nodeKey={generateNodeKey}
          formKey={generateFormTypeKey}
          nodeName={generateNodeName}
          setFormDia={setFormDia}
        /> */}
      </Dialog>
      <Dialog
        id="ImportBuildingDialog"
        header={t("Import Building")}
        visible={buildingImportDia}
        style={{ width: "25vw" }}
        // footer={renderFooterForm}
        onHide={() => {
          setBuildingImportDia(false);
        }}
      >
        <BuildingFileImport
          selectedNodeKey={selectedNodeKey}
          setBuildingImportDia={setBuildingImportDia}
          getFacilityStructure={getFacilityStructure}
        />
      </Dialog>
      <Dialog
        id="ImportBlockDialog"
        header={t("Import Block")}
        visible={blockImportDia}
        style={{ width: "25vw" }}
        // footer={renderFooterForm}
        onHide={() => {
          setBlockImportDia(false);
        }}
      >
        <BlockFileImport selectedNodeKey={selectedNodeKey} />
      </Dialog>
      <Dialog
        id="ImportFloorDialog"
        header={t("Import Floor")}
        visible={floorImportDia}
        style={{ width: "25vw" }}
        // footer={renderFooterForm}
        onHide={() => {
          setFloorImportDia(false);
        }}
      >
        <FloorFileImport
          selectedNodeKey={selectedNodeKey}
          setFloorImportDia={setFloorImportDia}
          getFacilityStructure={getFacilityStructure}
        />
      </Dialog>
      <Dialog
        id="ImportSpaceDialog"
        header={t("Import Space")}
        visible={spaceImportDia}
        style={{ width: "25vw" }}
        // footer={renderFooterForm}
        onHide={() => {
          setSpaceImportDia(false);
        }}
      >
        <SpaceFileImport
          selectedNodeKey={selectedNodeKey}
          setSpaceImportDia={setSpaceImportDia}
          getFacilityStructure={getFacilityStructure}
        />
      </Dialog>
      <Dialog
        className="mydialogpanel mygeneraldialogpanel"
        id="StructureDetailDialog"
        header={() => (
          <div className="flex" style={{ paddingBottom: "1.5rem" }}>
            <span className="task-header-title mt-2">{t("Structure Detail")}</span>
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
          <DisplayNode displayKey={displayKey} docTypes={docTypes} />
        </div>
      </Dialog>

      <div className="field" id="FacilityStructureManagementTreeBox">
        <Tree
          loading={loading || loadingUpdateSAP}
          value={data}
          onExpand={loadOnExpand}
          expandedKeys={expandedKeys}
          onToggle={(e) => {
            setExpandedKeys(e.value);
          }}
          dragdropScope="-"
          contextMenuSelectionKey={selectedNodeKey ? selectedNodeKey : ""}
          onContextMenuSelectionChange={(event: any) => {
            // console.log("onContextMenuSelectionChange", event);

            setSelectedNodeKey(event.value);
          }}
          onContextMenu={(event: any) => {
            setSelectedNode(event.node);
            setCanDelete(event.node.canDelete); // for use import building control on context menu
            setSelectedFacilityType(event.node.nodeType);
            cm.current.show(event.originalEvent);
          }}
          onDragDrop={(event: any) => {
            if (event.value.length > 1) {
              toast?.current?.show({
                severity: "error",
                summary: t("Error"),
                detail: t("You can't drag here."),
                life: 3000,
              });
              return;
            }
            // dragConfirm(event.dragNode._id.low, event.dropNode._id.low);
            dragConfirm(
              event.dragNode.id,
              event.dropNode.id,
              event.dropNode.key,
              event.dragNode.key,
              event.dragNode.labels,
              event.dropNode.labels,
            );
          }}
          filter
          filterBy="label,name,description,tag,key"
          filterPlaceholder={t("Search")}
          filterMode="strict"
          filterTemplate={filterTemplate}
          filterValue={search}
          onFilterValueChange={(e) => {
            setSearchParams({ search: e.value });
            setSearch(e.value);
          }}
          nodeTemplate={(data: Node, options: any) => (
            <span className="flex align-items-center font-bold">
              {/*{data.code ? data.code + " / " : ""}*/}
              {/*{data.label}*/}
              {/* {console.log(data, "datadatadatadata")} */}
              {data?.architecturalCode && data?.architecturalCode + " / "}
              {data.name}
              {
                <>
                  <span className="ml-4" id="AddEditDeleteSpan">
                    <Button
                      id="AddItemBtn"
                      icon="pi pi-plus"
                      className="p-button-rounded p-button-secondary p-button-text"
                      aria-label="Add Item"
                      onClick={() => {
                        setSelectedNodeKey(data.key);
                        setAddDia(true);
                      }}
                      title={t("Add Item")}
                    />
                    {data.realm === undefined && (
                      <>
                        <Button
                          id="EditItemBtn"
                          icon="pi pi-pencil"
                          className="p-button-rounded p-button-secondary p-button-text"
                          aria-label="Edit Item"
                          onClick={() => {
                            setSelectedNodeKey(data.key);
                            let dataKey: any = data.key;
                            setIsUpdate(true);
                            // getNodeInfoAndEdit(dataKey);
                            setSelectedFacilityType(data.nodeType);
                            setEditDia(true);
                          }}
                          title={t("Edit Item")}
                        />
                        {customerCode !== Customers.IFM && (
                          <Button
                            id="DeleteBtn"
                            icon="pi pi-trash"
                            className="p-button-rounded p-button-secondary p-button-text"
                            aria-label="Delete"
                            onClick={() => {
                              setSelectedNodeKey(data.key);
                              setSelectedNode(data);
                              setDelDia(true);
                            }}
                            title={t("Delete")}
                          />
                        )}

                        <Button
                          id="DisplayItemBtn"
                          icon="pi pi-eye"
                          className="p-button-rounded p-button-secondary p-button-text"
                          aria-label="Display Item"
                          onClick={() => {
                            setSelectedNodeKey(data.key);
                            setDisplay(true);
                            setDisplayKey(data.key);
                          }}
                          title={t("View Data")}
                        />
                        <Button
                          id="OpenInNewPageBtn"
                          icon="pi pi-external-link"
                          className="p-button-rounded p-button-secondary p-button-text"
                          aria-label="Open In New Page"
                          onClick={() => {
                            const nodeKey = (data as any)?.key ?? "";
                            if (!nodeKey) return;
                            const url = `/architecture/${nodeKey}`;
                            window.open(url, "_blank");
                          }}
                          title={t("Open In New Page")}
                        />
                        {data.labels?.[0] == "Space" ? (
                          <Button
                            id="DisplayItemBtn"
                            icon="pi pi-map"
                            className="p-button-rounded p-button-secondary p-button-text"
                            aria-label="Display Item"
                            onClick={() => {
                              const spaceId = data.id || "";
                              const spaceName = data.name;
                              const url = `/operations-center?spaceId=${spaceId}&spaceName=${spaceName}`;
                              window.open(url, "_blank");
                            }}
                            title={t("View Data")}
                          />
                        ) : null}
                        {(data.labels?.[0] == "Block" && customerCode === Customers.IFM) ? (
                          <Button
                            id="DisplayItemBtn"
                            icon="pi pi-refresh"
                            className="p-button-rounded p-button-secondary p-button-text"
                            aria-label="Display Item"
                            onClick={() => {
                              const blockId = data?.id?.toString() || "";
                              const label = ["Block"];

                              const params = {
                                identifier: blockId,
                                label: label
                              }
                              setLoadingUpdateSAP(true);
                              FacilityStructureService.updateFacilityStructureFromSAP(params)
                                .then((res) => {
                                  toast?.current?.show({
                                    severity: "success",
                                    summary: t("Successful"),
                                    detail: t("Block data updated from SAP successfully"),
                                    life: 3000,
                                  });

                                  getFacilityStructure();
                                })
                                .catch((err) => {
                                  toast?.current?.show({
                                    severity: "error",
                                    summary: t("Error"),
                                    detail: err.response ? err.response.data.message : err.message,
                                    life: 3000,
                                  });
                                }).finally(() => {
                                  setLoadingUpdateSAP(false);
                                });


                            }}
                            title={t("View Data")}
                          />
                        ) : null}
                      </>
                    )}

                    {/* {
                  data.hasType &&  */}
                    {/* <Button
                      icon="pi pi-book"
                      className="p-button-rounded p-button-secondary p-button-text"
                      aria-label="Edit Form"
                      // onClick={(e) => navigate(`/formgenerate/${data.key}?id=${data._id.low}`,
                      // {
                      //   state: {
                      //     data: data,
                      //     rootId: structure.root._id.low,
                      //   }
                      // }
                      // )}
                      // onClick={() => window.open(`http://localhost:3001/formgenerate/${data._id.low}?formType=${data.labels}?className=${data.className}`, '_blank')}
                      // onClick={(e) => navigate(`/formgenerate/${data._id.low}?typeKey=${data.formTypeId}`)}
                      onClick={() => {
                        console.log(data);
                        setGenerateNodeKey(data.key);
                        setGenerateFormTypeKey(data.formTypeId);
                        setGenerateNodeName(data.label);
                        setFormDia(true);
                      }}
                      title={t("Edit Form")}
                    /> */}

                    {isPlanner &&
                      env.VITE_API_PLANNER_CLIENT &&
                      data.nodeType === "Floor" &&
                      (data.hasPlan ? (
                        <a
                          href={env.VITE_API_PLANNER_CLIENT + "?key=" + data.key}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button
                            id="GoPlanBtn"
                            icon="pi pi-map"
                            className="p-button-rounded p-button-info p-button-outlined"
                            aria-label="Go Plan"
                            title={"Go Plan"}
                          />
                        </a>
                      ) : (
                        <Button
                          id="AddPlanBtn"
                          icon="pi pi-map"
                          className="p-button-rounded p-button-help p-button-outlined"
                          aria-label="Add Plan"
                          title={"Add Plan"}
                          onClick={() => {
                            setSelectedNodeParent(options.props.parent);
                            setSelectedNodeKey(data.key);
                            setPlanDia(true);
                          }}
                        />
                      ))}

                    {/* <Button
                  icon="pi pi-book" className="p-button-rounded p-button-secondary p-button-text" aria-label="Edit Form"
                  // onClick={(e) => navigate(`/formgenerate/${data.key}?id=${data._id.low}`, 
                  // {
                  //   state: {
                  //     data: data,
                  //     rootId: structure.root._id.low,
                  //   }
                  // }
                  // )} 
                  onClick={(e) => console.log(data)}

                  title="Edit Form"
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

export default SetFacilityStructure;
