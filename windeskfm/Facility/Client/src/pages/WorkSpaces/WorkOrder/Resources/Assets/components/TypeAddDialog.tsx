import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "../../../../../../components/SignumComponents";
import useToast from "../../../../../../hooks/useToast";
import TypesService from "../../../../../../services/types";
import WorkspaceResourcesService from "../../../../../../services/workspaceResources";
import { TypeAddTable } from "./TypeAddTable";

interface Params {
  showAddTypeDialog: boolean;
  setShowTypeAddDialog: React.Dispatch<React.SetStateAction<boolean>>;
  resourceOwnerId: string;
  getTypes: () => void;
  addedTypes: any;
  resourcesOwner?: string;
  selectedWorkspaceId?: string;
}
export const TypeAddDialog = ({
  showAddTypeDialog,
  setShowTypeAddDialog,
  resourceOwnerId,
  getTypes,
  addedTypes,
  resourcesOwner,
  selectedWorkspaceId,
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

  const [typesData, setTypesData] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedResourceTypes, setSelectedResourceTypes] = useState<any>([]);
  const [typeAddLoading, setTypeAddLoading] = useState<boolean>(false);

  useEffect(() => {
    getAllTypes();
  }, []);

  const getAllTypes = async () => {
    TypesService.findAll({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
    })
      .then((res) => {
        setTypesData(res.data.children);
        setLoading(false);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: err.response ? err.response.data.message : err.message,
          life: 2000,
        });
        setLoading(false);
      });
  };

  const handleAddTypes = async (data: any) => {
    let typeIds = data.map((type: any) => {
      return { id: type.id?.toString() };
    });
    setLoading(true);
    setTypeAddLoading(true);
    await WorkspaceResourcesService.addWorkspaceType(resourcesOwner || "WorkSpace", resourceOwnerId, typeIds)
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: `${t("Types added to workspace successfully")}`,
          life: 3000,
        });
        getTypes();
        setShowTypeAddDialog(false);
        setLoading(false);
        setTypeAddLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setLoading(false);
        setTypeAddLoading(false);
      });
  };

  const isSelectable = (data: any) => {
    //todo refactor this code snippet
    let check: boolean = false;
    addedTypes?.filter((system: any) => {
      if (system.key === data.key) {
        check = true;
      }

      return system.key === data.key;
    });

    return !check;
  };

  const isRowSelectable = (event: any) => (event.data ? isSelectable(event.data) : true);

  const rowClassName = (data: any) => (isSelectable(data) ? "" : "p-disabled");
  return (
    <SignumGeneralDialog
      title={t("Add Types To Workspace Environment")}
      show={showAddTypeDialog}
      setShow={setShowTypeAddDialog}
      dialogStyle={{ width: "80%" }}
      submitButtonDisabled={!(selectedResourceTypes && selectedResourceTypes?.length > 0) ? true : false}
      handleSubmit={() => {
        if (selectedResourceTypes?.length > 0) {
          handleAddTypes(selectedResourceTypes);
        }
      }}
      submitButtonLoading={typeAddLoading}
      // blockScroll //todo add to SignumGeneralDialog
    >
      <TypeAddTable
        setTypesData={setTypesData}
        handleAddTypes={handleAddTypes}
        loading={loading}
        isRowSelectable={isRowSelectable}
        rowClassName={rowClassName}
        resourcesOwner={resourcesOwner}
        resourceOwnerId={resourceOwnerId}
        selectedWorkspaceId={selectedWorkspaceId}
        selectedResourceTypes={selectedResourceTypes}
        setSelectedResourceTypes={setSelectedResourceTypes}
      />
    </SignumGeneralDialog>
  );
};
