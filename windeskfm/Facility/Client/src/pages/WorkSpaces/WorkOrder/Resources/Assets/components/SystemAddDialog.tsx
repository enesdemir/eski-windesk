import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumGeneralDialog } from "../../../../../../components/SignumComponents";
import useToast from "../../../../../../hooks/useToast";
import SystemService from "../../../../../../services/types";
import WorkspaceResourcesService from "../../../../../../services/workspaceResources";
import { AllSystemsTable } from "./AllSystemsTable";

interface Params {
  showAddTypeDialog: boolean;
  setShowTypeAddDialog: React.Dispatch<React.SetStateAction<boolean>>;
  setShowSystemAddDialog: React.Dispatch<React.SetStateAction<boolean>>;
  resourceOwnerId: string;
  getSystems: () => void;
  addedSystems: any;
  resourcesOwner?: string;
}
export const SystemAddDialog = ({
  showAddTypeDialog,
  setShowTypeAddDialog,
  setShowSystemAddDialog,
  resourceOwnerId,
  getSystems,
  addedSystems,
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

  const [systemsData, setTSystemsData] = useState<any>([]);
  const [selectedData, setSelectedData] = useState<any>();
  const [systemAddLoading, setSystemAddLoading] = useState<boolean>(false);

  useEffect(() => {
    getAllSystems();
  }, []);

  const getAllSystems = async () => {
    SystemService.findAll({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
    })
      .then((res) => {
        setTSystemsData(res.data.children);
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

  const handleAddSystem = async (rowData: any) => {
    let systems = selectedData?.map((item: any) => {
      return {
        id: item?._id?.low.toString(),
      };
    });

    setSystemAddLoading(true);
    await WorkspaceResourcesService.addWorkspaceSystem(resourcesOwner || "WorkSpace", resourceOwnerId, systems)
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          // detail: `${t("System")} "` + rowData?.[0]?.name + `" ${t("added to workspace successfully")}`,
          detail: `${t("Selected systems added to workspace successfully")}`,
          life: 3000,
        });
        getSystems();
        setShowTypeAddDialog(false);
        setSystemAddLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setSystemAddLoading(false);
      });
  };

  return (
    <SignumGeneralDialog
      title={t("Add Systems To Workspace Resources")}
      show={showAddTypeDialog}
      setShow={setShowSystemAddDialog}
      dialogStyle={{ width: "80%" }}
      submitButtonDisabled={!(selectedData && selectedData?.length > 0) ? true : false}
      handleSubmit={() => {
        if (selectedData?.length > 0) {
          handleAddSystem(selectedData);
        }
      }}
      submitButtonLoading={systemAddLoading}

      // blockScroll //todo add to SignumGeneralDialog
    >
      <AllSystemsTable
        workspaceId={resourceOwnerId}
        setSelectedSystems={setTSystemsData}
        setShowAddTypeDialog={setShowSystemAddDialog}
        getWSSystems={getSystems}
        addedSystems={addedSystems}
        resourcesOwner={resourcesOwner}
        selectedRows={selectedData} //todo the namings will be standardized later so do not worry, please :)
        setSelectedRows={setSelectedData}
      ></AllSystemsTable>
    </SignumGeneralDialog>
  );
};
