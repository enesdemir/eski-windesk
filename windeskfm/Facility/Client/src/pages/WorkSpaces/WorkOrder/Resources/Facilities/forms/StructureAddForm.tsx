import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import { Tree, TreeCheckboxSelectionKeys } from "primereact/tree";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import useToast from "../../../../../../hooks/useToast";
import FacilityStructureLazyService from "../../../../../../services/facilitystructurelazy";
import WorkspaceResourcesService from "../../../../../../services/workspaceResources";

//?-------------------------------------------------------------------------------------------------------
interface TreeNode {
  key: string;
  label: string;
}
//?-------------------------------------------------------------------------------------------------------

interface Params {
  showAddStructureDialog: boolean;
  setShowStructureAddDialog: React.Dispatch<React.SetStateAction<boolean>>;
  resourceOwnerId: string;
  getStructures: () => void;
  savedStructures: any;
  resourcesOwner?: string;
}
export const StructureAddForm = ({
  showAddStructureDialog,
  setShowStructureAddDialog,
  resourceOwnerId,
  getStructures,
  savedStructures,
  resourcesOwner,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });

  const [structuresData, setStructuresData] = useState<any>([]);
  const [folderStructures, setFolderStructures] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // const [selectedKeys, setSelectedKeys] = useState<TreeCheckboxSelectionKeys | null>(null);
  const [selectedKeys, setSelectedKeys] = useState<any | null>(null);

  const [selectedNode, setSelectedNode] = useState<any>([]);

  //?-------------------------------------------------------------------------------------------------------
  const [disabledKeys, setDisabledKeys] = useState<any>([]);
  //?-------------------------------------------------------------------------------------------------------

  useEffect(() => {
    getAllStructures();
  }, [showAddStructureDialog]);

  //?-------------------------------------------------------------------------------------------------------
  useEffect(() => {
    // Set the disabled keys based on the previously saved selected nodes
    if (!savedStructures) return;
    const keys = savedStructures.map((node: any) => node.key);
    setDisabledKeys(keys);
  }, [savedStructures]);

  const isNodeDisabled = (node: TreeNode): boolean => {
    return disabledKeys.includes(node.key);
  };

  useEffect(() => {
    if (disabledKeys?.length > 0 && showAddStructureDialog) {
      for (let i = 0; i < disabledKeys?.length; i++) {
        // Loop through the disabled keys and set them as selected
        setSelectedKeys((prev: any) => {
          return {
            ...prev,
            [disabledKeys[i]]: {
              checked: "true",
              partialChecked: "true",
            },
          };
        });
      }
    }
  }, [disabledKeys, showAddStructureDialog]);
  //?-------------------------------------------------------------------------------------------------------

  const getAllStructures = async () => {
    setLoading(true);
    FacilityStructureLazyService.findAll()
      .then((res) => {
        setLoading(false);
        let strcutures = [res?.data].map((node: any) => fixNodes(node));
        setStructuresData(strcutures);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        setLoading(false);
      });

    if (resourcesOwner !== "WorkSpace") {
      //todo buradan devam et
      WorkspaceResourcesService.getParentsStructures(
        {
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? lazyParams.sortField : "name",
        },
        resourceOwnerId,
        resourcesOwner || "Folder",
      )
        .then((res) => {
          setLoading(false);
          let strcutures = [res?.data?.parentResources].map((node: any) => fixNodes(node));
          setFolderStructures(strcutures);
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 2000,
          });
          setLoading(false);
        });
    }
  };

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const fixNodes = (node: any) => {
    node.label = node.name;
    // node.key = node.id;
    if (node.children) {
      node.children = node.children.map((child: any) => fixNodes(child));
    }
    return node;
  };

  const loadOnExpand = async (event: any) => {
    let nodeParameters: any = {};
    nodeParameters = {
      key: event.node.key,
      leafType: "Space",
      rootLabels: [event.node.nodeType],
    };

    setLoading(true);
    FacilityStructureLazyService.lazyLoadByKey(nodeParameters)
      .then((res) => {
        event.node.children = res.data.children.map((child: any) => {
          return fixNodes(child);
        });

        setStructuresData([...structuresData]);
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
  };

  const renderFooterAdd = () => {
    let shouldBeDisabled = disabledKeys?.length > 0 && selectedNode?.length === 0;
    return (
      <div>
        <Button
          label={t("Cancel")}
          icon="pi pi-times"
          onClick={() => {
            setShowStructureAddDialog(false);
            setSelectedNode({});
          }}
          className="p-button-text"
        />
        <Button
          label={t("Save")}
          icon="pi pi-check"
          onClick={handleAddStructure}
          autoFocus
          loading={loading}
          disabled={shouldBeDisabled}
        />
      </div>
    );
  };

  const handleAddStructure = async () => {
    setLoading(true);

    const structures = selectedNode.map((node: any) => {
      return { id: node?.id.toString(), label: node?.nodeType };
    });

    if (structures.length === 0) {
      toast?.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t(`Can not add same node`),
        life: 3000,
      });
      setLoading(false);
      return;
    }

    await WorkspaceResourcesService.addWorkspaceStructure(resourceOwnerId, structures, resourcesOwner || "WorkSpace")
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Structures added to workspace successfully"),
          life: 3000,
        });
        getStructures();
        setShowStructureAddDialog(false);
        setSelectedNode({});
        setLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setLoading(false);
      });
  };

  useEffect(() => {
    if (!showAddStructureDialog) {
      setSelectedKeys(null);
      setSelectedNode([]);
    }
  }, [showAddStructureDialog]);

  return (
    <Dialog
      header={t("Add Facility Structures To Workspace Environment")}
      visible={showAddStructureDialog}
      style={{ width: "80%", height: "90%" }}
      onHide={() => {
        setShowStructureAddDialog(false);
      }}
      footer={renderFooterAdd}
      blockScroll
    >
      <div className="flex flex-column  " style={{ height: "100%" }}>
        <p className="font-italic text-blue-400">
          {t("Nodes which you select and its children automatically will be added to workspace.")}
        </p>

        <Tree
          value={structuresData}
          selectionMode="checkbox"
          selectionKeys={selectedKeys}
          //?-------------------------------------------------------------------------------------------------------
          onSelectionChange={(e) => {
            setSelectedKeys(e.value as TreeCheckboxSelectionKeys);
            console.log("e.value", e.value as TreeCheckboxSelectionKeys);
          }}
          nodeTemplate={(node: TreeNode) => {
            const disabled = isNodeDisabled(node);

            return (
              <span className={disabled ? "text-300" : ""} style={disabled ? { cursor: "auto" } : {}}>
                {node.label}
              </span>
            );
          }}
          // nodeTemplate={(node: TreeNode) => {
          //   const disabled = !folderStructures?.includes(node); // Check if the node is not in realStructures

          //   return (
          //     <span className={disabled ?  "text-300" : ""} style={disabled ? { cursor: "default" } : {}}>
          //       {node.label}
          //     </span>
          //   );
          // }}
          //?-------------------------------------------------------------------------------------------------------

          className="w-full md:w-30rem"
          onExpand={loadOnExpand}
          loading={loading}
          onSelect={(e: any) => {
            setSelectedNode((prev: any) => {
              if (prev) {
                return [...prev, e?.node];
              } else {
                return [e?.node];
              }
            });
          }}
          onUnselect={(e: any) => {
            setSelectedNode((prev: any) => prev?.filter((item: any) => item?.name !== e?.node?.name));
          }}
        />
      </div>
    </Dialog>
  );
};
