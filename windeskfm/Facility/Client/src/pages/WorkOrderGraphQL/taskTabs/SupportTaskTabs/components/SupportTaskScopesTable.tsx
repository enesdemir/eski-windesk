import moment from "moment";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { MenuItem } from "primereact/menuitem";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumTableOverlayPanel } from "../../../../../components/SignumComponents";
import { useCheckListValuesLazyQuery } from "../../../../../graphql/queries/workorder/maintenanceTask.queries.general.hooks";
import useToast from "../../../../../hooks/useToast";
import { MaintenanceTaskScopeFilesDialog } from "../../MaintenanceTaskTabs/components/MaintenanceTaskScopeFilesDialog";
import { SupportTaskScopeEffortsDialog } from "./SupportTaskScopeEffortsDialog";
import { SupportTaskScopeRequestedResourcesDialog } from "./SupportScopeComponents/SupportTaskScopeRequestedResourcesDialog";
import { SupportTaskScopeUsedResourcesDialog } from "./SupportScopeComponents/SupportTaskScopeUsedResourcesDialog";
import useGetUsersById from "@/hooks/useGetUsers";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";

interface SupportScopesTableProps {
  scopesData: any;
  setShowISGMessage: React.Dispatch<React.SetStateAction<boolean>>;
  loading?: boolean;
  setSelectedScope: React.Dispatch<React.SetStateAction<any>>;
  setIsCheckItemsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  taskId: any;
  setCheckListValueId: React.Dispatch<React.SetStateAction<any>>;
  setShouldRefill: React.Dispatch<React.SetStateAction<boolean>>;
  checkListValueId: any;
  taskData?: any;
}
export const SupportTaskScopesTable = ({
  scopesData,
  setShowISGMessage,
  loading,
  setSelectedScope,
  setIsCheckItemsOpen,
  taskId,
  setCheckListValueId,
  setShouldRefill,
  checkListValueId,
  taskData
}: SupportScopesTableProps) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const op = useRef<any>(null);

  const [selectedScopeLocal, setSelectedScopeLocal] = useState<any>(null);
  const [selectedScopeWTech, setSelectedScopeLocalWTech] = useState<any>([]);
  const [showEffortsDialog, setShowEffortsDialog] = useState<boolean>(false);
  const [showImagesDialog, setShowImagesDialog] = useState<boolean>(false);
  const [showDocumentsDialog, setShowDocumentsDialog] = useState<boolean>(false);
  const [showRequestedResourcesDialog, setShowRequestedResourcesDialog] = useState<boolean>(false);
  const [showUsedResourcesDialog, setShowUsedResourcesDialog] = useState<boolean>(false);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const disabledActions = taskData?.assignedUser === null || taskData?.assignedUser === undefined;

  useEffect(() => {
    if (showUsedResourcesDialog || showRequestedResourcesDialog) {
      getCheckListValueId(selectedScopeLocal?.scopeLabel, selectedScopeLocal?.referenceId, true);
    }
  }, [showUsedResourcesDialog, showRequestedResourcesDialog]);

  const [
    getScopesCheckListValueId,
    {
      data: scopesCheckListValueIdLazyData,
      loading: scopesCheckListValueIdLazyLoading,
      error: scopesCheckListValueIdLazyError,
    },
  ] = useCheckListValuesLazyQuery({
    variables: {
      where: {
        AND: [
          {
            SupportTask_ALL: {
              id: 0, //task id
            },
            // Component_ALL: {
            //   id: 1048 //scope id
            // }
          },
        ],
      },
    },
  });

  const getCheckListValueId = (scopeType: String, scopeId: Number, overlayPanel?: Boolean) => {
    let params: any = {};
    if (scopeType === "Component") {
      params = {
        where: {
          AND: [
            {
              SupportTask_ALL: {
                id: taskId, //task id
              },
              Component_ALL: {
                referenceId: scopeId, //scope id
              },
            },
          ],
        },
      };
    } else if (scopeType === "FacilityStructure") {
      params = {
        where: {
          AND: [
            {
              SupportTask_ALL: {
                id: taskId, //task id
              },
              FacilityStructure_ALL: {
                referenceId: scopeId, //scope id
              },
            },
          ],
        },
      };
    } else if (scopeType === "System") {
      params = {
        where: {
          AND: [
            {
              SupportTask_ALL: {
                id: taskId, //task id
              },
              System_ALL: {
                referenceId: scopeId, //scope id
              },
            },
          ],
        },
      };
    }

    getScopesCheckListValueId({
      variables: params,
    })
      .then((res) => {
        setCheckListValueId(res?.data?.checkListValues?.[0]?.id);
        if (!overlayPanel) {
          setIsCheckItemsOpen(true);
        }
      })
      .catch((err) => {
        console.error("err", err);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };

  const handleShowEfforts = () => {
    setShowEffortsDialog(true);
  };

  const statusBodyTemplate = (rowData: any) => {
    if (rowData?.status === "Started") {
      return (
        <Button
          icon="pi pi-angle-double-right"
          rounded
          text
          title={t("Continue")}
          size={"large"}
          onClick={() => {
            setSelectedScope(rowData);
            getCheckListValueId(rowData?.scopeLabel, rowData?.referenceId);
            setShouldRefill(true);
          }}
          loading={scopesCheckListValueIdLazyLoading}
          disabled={disabledActions}
        />
      );
    } else if (rowData?.status === "Finished") {
      return (
        <Button
          icon="pi pi-check"
          rounded
          text
          title={t("Show finished scope check items")}
          size={"large"}
          severity={"success"}
          onClick={() => {
            setSelectedScope(rowData);
            getCheckListValueId(rowData?.scopeLabel, rowData?.referenceId);
            setShouldRefill(true);
          }}
          loading={scopesCheckListValueIdLazyLoading}
          disabled={disabledActions}
        />
      );
    } else {
      return (
        <Button
          icon="pi pi-play"
          rounded
          text
          title={t("Start")}
          size={"large"}
          severity={"success"}
          onClick={() => {
            setShowISGMessage(true);
            setSelectedScope(rowData);
            setShouldRefill(false);
          }}
          disabled={disabledActions}
        />
      );
    }
  };

  const scopeTypeColumnBody = (rowData: any) => {
    return (
      <>
        {rowData?.scopeLabel === "Component" && <span>{t("Component")}</span>}
        {rowData?.scopeLabel === "FacilityStructure" && <span>{t("Location")}</span>}
        {rowData?.scopeLabel === "System" && <span>{t("System")}</span>}
      </>
    );
  };

  const startDateColumnBody = (rowData: any) => {
    return (
      <span>{rowData?.startDate ? convertToLocalDateTimeFromUTC(rowData?.startDate, timeZone) : "-"}</span>
    );
  };

  const technicianTemplate = (rowData: any) => {
    const { data, loading } = useGetUsersById(rowData?.technician);

    if (loading) return <span> {t("Loading...")} </span>;

    const userInfo = data?.[0];
    const user =
      userInfo?.firstName && userInfo?.lastName
        ? `${userInfo.firstName} ${userInfo.lastName}`
        : userInfo?.username
          ? userInfo.username
          : "-";

    return <span>{user}</span>;
  };

  const handleShowUploadedImages = () => {
    setShowImagesDialog(true);
  };

  const handleShowUploadedDocuments = () => {
    setShowDocumentsDialog(true);
  };

  const handleShowUsedResources = () => {
    setShowUsedResourcesDialog(true);
  };

  const handleShowRequestedResources = () => {
    setShowRequestedResourcesDialog(true);
  };

  const actionBodyTemplate = (rowData: any) => {
    const items: MenuItem[] = [
      {
        label: t("Show Efforts"),
        command: () => {
          handleShowEfforts();
        },
      },
      {
        label: t("Show Uploaded Images"),
        command: () => {
          handleShowUploadedImages();
        },
      },
      {
        label: t("Show Uploaded Documents"),
        command: () => {
          handleShowUploadedDocuments();
        },
      },
      {
        label: t("Show Used Resources"),
        command: () => {
          handleShowUsedResources();
        },
      },
      {
        label: t("Show Requested Resources"),
        command: () => {
          handleShowRequestedResources();
        },
      },
    ];
    return (
      <div className="maintenance-detail-actions">
        <SignumTableOverlayPanel
          op={op}
          rowData={rowData}
          onClick={() => setSelectedScopeLocal(rowData)}
          menuItems={items}
          disabled={disabledActions}
        />
      </div>
    );
  };

  // useEffect(() => {    
  //   if (selectedScopeLocal && selectedScopeLocal.efforts && selectedScopeLocal.efforts.length > 0) {
  //     const scopeWTech = selectedScopeLocal.efforts.map((effort: any) => ({
  //       startDate: effort.startDate,
  //       endDate: effort.endDate,
  //       effortDuration: effort.effortDuration,
  //       effortType: effort.effortType,
  //       description: effort.description,
  //       technician: `${effort.effortOfUsers[0]?.userOriginal?.properties?.firstName || ""} ${
  //         effort.effortOfUsers[0]?.userOriginal?.properties?.lastName || ""
  //       }`,
  //     }));
  //     setSelectedScopeLocalWTech(scopeWTech);
  //   } else {
  //     setSelectedScopeLocalWTech([]);
  //   }
  // }, [selectedScopeLocal]);

  return (
    <>
      <div style={{ width: "100%" }}>
        <DataTable
          value={scopesData}
          className="w-full"
          paginator
          rows={10}
          rowsPerPageOptions={[10, 25, 50]}
          showGridlines
          tableStyle={{}}
          loading={loading}
          emptyMessage={t("No Data Found")}
        >
          <Column field="name" header={t("Name")}></Column>
          <Column body={scopeTypeColumnBody} header={t("Scope Type")}></Column>
          <Column body={startDateColumnBody} header={t("Start Date")}></Column>
          <Column body={technicianTemplate} header={t("Technician")}></Column>
          <Column
            body={statusBodyTemplate}
            bodyStyle={{ overflow: "visible", textAlign: "start" }}
            exportable={false}
            filter={false}
          />
          <Column field="" header="" body={actionBodyTemplate} />
        </DataTable>
      </div>

      <SupportTaskScopeEffortsDialog
        efforts={selectedScopeLocal?.efforts}
        showEffortsDialog={showEffortsDialog}
        setShowEffortsDialog={setShowEffortsDialog}
        loading={loading} //! may be change
      />

      <SupportTaskScopeUsedResourcesDialog
        checkListValueId={checkListValueId}
        showUsedResourcesDialog={showUsedResourcesDialog}
        setShowUsedResourcesDialog={setShowUsedResourcesDialog}
        title={t("Used Resources of", { name: selectedScopeLocal?.properties?.name })}
        selectedScopeLocal={selectedScopeLocal}
      />

      <SupportTaskScopeRequestedResourcesDialog
        checkListValueId={checkListValueId}
        showRequestedResourcesDialog={showRequestedResourcesDialog}
        setShowRequestedResourcesDialog={setShowRequestedResourcesDialog}
        title={t("Requested Resources of", { name: selectedScopeLocal?.properties?.name })}
      />

      {selectedScopeLocal && (
        <>
          <MaintenanceTaskScopeFilesDialog
            images={selectedScopeLocal?.images || []}
            showFilesDialog={showImagesDialog}
            setShowFilesDialog={setShowImagesDialog}
            loading={loading} //! may be change
            fileType={"image"}
            title={t("Images of", { name: selectedScopeLocal?.properties?.name })}
          />
          <MaintenanceTaskScopeFilesDialog
            documents={selectedScopeLocal?.documents || []}
            showFilesDialog={showDocumentsDialog}
            setShowFilesDialog={setShowDocumentsDialog}
            loading={loading} //! may be change
            fileType={"documents"}
            title={t("Documents of", { name: selectedScopeLocal?.properties?.name })}
          />
        </>
      )}
    </>
  );
};
