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
import { MaintenanceTaskScopeEffortsDialog } from "./MaintenanceTaskScopeEffortsDialog";
import { MaintenanceTaskScopeFilesDialog } from "./MaintenanceTaskScopeFilesDialog";
import { MaintenanceTaskScopePreviousMaintenanceDatesDialog } from "./MaintenanceTaskScopeLastMaintenanceDateDialog";
import { MaintenanceTaskScopeRequestedMaterialsDialog } from "./MaintenanceTaskScopeRequestedMaterialsDialog";
import { MaintenanceTaskScopeUsedSparePartsDialog } from "./MaintenanceTaskScopeUsedSparePartsDialog";
import useGetUsersById from "@/hooks/useGetUsers";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";

interface MaintenanceScopesTableProps {
  scopesData: any;
  setShowISGMessage: React.Dispatch<React.SetStateAction<boolean>>;
  loading?: boolean;
  setSelectedScope: React.Dispatch<React.SetStateAction<any>>;
  setIsCheckItemsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  taskId: any;
  checkListValueId: any;
  setCheckListValueId: React.Dispatch<React.SetStateAction<any>>;
  setShouldRefill: React.Dispatch<React.SetStateAction<boolean>>;
  taskData?: any;
}
export const MaintenanceTaskScopesTable = ({
  scopesData,
  setShowISGMessage,
  loading,
  setSelectedScope,
  setIsCheckItemsOpen,
  taskId,
  checkListValueId,
  setCheckListValueId,
  setShouldRefill,
  taskData,
}: MaintenanceScopesTableProps) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const op = useRef<any>(null);

  const [selectedScopeLocal, setSelectedScopeLocal] = useState<any>(null);
  const [showEffortsDialog, setShowEffortsDialog] = useState<boolean>(false);
  const [showImagesDialog, setShowImagesDialog] = useState<boolean>(false);
  const [showDocumentsDialog, setShowDocumentsDialog] = useState<boolean>(false);
  const [showUsedSparePartsDialog, setShowUsedSparePartsDialog] = useState<boolean>(false);
  const [showUsedRequestedMaterialsDialog, setShowUsedRequestedMaterialsDialog] = useState<boolean>(false);
  const [showPreviousMaintenanceDatesDialog, setShowPreviousMaintenanceDatesDialog] = useState<boolean>(false);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const disabledActions = taskData?.assignedUser === null || taskData?.assignedUser === undefined;

  useEffect(() => {
    if (showUsedSparePartsDialog || showUsedRequestedMaterialsDialog) {
      getCheckListValueId(selectedScopeLocal?.labels[0], selectedScopeLocal?.referenceId, true);
    }
  }, [showUsedSparePartsDialog, showUsedRequestedMaterialsDialog]);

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
            MaintenanceTask_ALL: {
              id: 210, //task id
            },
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
              MaintenanceTask_ALL: {
                id: taskId, //task id
              },
              Component_ALL: {
                referenceId: +scopeId, //scope id
              },
            },
          ],
        },
      };
    } else if (scopeType === "FacilityStructure" || scopeType === "Space") {
      params = {
        where: {
          AND: [
            {
              MaintenanceTask_ALL: {
                id: taskId, //task id
              },
              FacilityStructure_ALL: {
                referenceId: +scopeId, //scope id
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
              MaintenanceTask_ALL: {
                id: taskId, //task id
              },
              System_ALL: {
                referenceId: +scopeId, //scope id
              },
            },
          ],
        },
      };
    }

    getScopesCheckListValueId({
      variables: params,
    })
      .then((res: any) => {
        setCheckListValueId(res?.data?.checkListValues?.[0]?.id);
        if (!overlayPanel) {
          setIsCheckItemsOpen(true);
        }
      })
      .catch((err: any) => {
        console.log("err", err);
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

  const handleShowUploadedImages = () => {
    setShowImagesDialog(true);
  };

  const handleShowUploadedDocuments = () => {
    setShowDocumentsDialog(true);
  };

  const handleShowUsedSpareParts = () => {
    setShowUsedSparePartsDialog(true);
  };

  const handleShowRequestedMaterials = () => {
    setShowUsedRequestedMaterialsDialog(true);
  };

  const handleShowPreviousMaintenanceDates = () => {
    setShowPreviousMaintenanceDatesDialog(true);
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
        label: t("Show Used Spare Parts"),
        command: () => {
          handleShowUsedSpareParts();
        },
      },
      {
        label: t("Show Requested Materials"),
        command: () => {
          handleShowRequestedMaterials();
        },
      },
      {
        label: t("Show Previous Maintenance Dates"),
        command: () => {
          handleShowPreviousMaintenanceDates();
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
          <Column field="tagNumber" header={t("Tag Number")}></Column>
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

      <MaintenanceTaskScopeEffortsDialog
        efforts={selectedScopeLocal?.efforts}
        showEffortsDialog={showEffortsDialog}
        setShowEffortsDialog={setShowEffortsDialog}
        loading={loading} //! may be change
        title={t("Efforts of", { name: selectedScopeLocal?.properties?.name })}
      />
      <MaintenanceTaskScopeUsedSparePartsDialog
        checkListValueId={checkListValueId}
        showUsedSparePartsDialog={showUsedSparePartsDialog}
        setShowUsedSparePartsDialog={setShowUsedSparePartsDialog}
        title={t("Used Spare Parts of", { name: selectedScopeLocal?.properties?.name })}
      />

      <MaintenanceTaskScopeRequestedMaterialsDialog
        checkListValueId={checkListValueId}
        showRequestedMaterialsDialog={showUsedRequestedMaterialsDialog}
        setShowRequestedMaterialsDialog={setShowUsedRequestedMaterialsDialog}
        title={t("Requested Materials of", { name: selectedScopeLocal?.properties?.name })}
      />

      <MaintenanceTaskScopePreviousMaintenanceDatesDialog
        showRequestedMaterialsDialog={showPreviousMaintenanceDatesDialog}
        setShowRequestedMaterialsDialog={setShowPreviousMaintenanceDatesDialog}
        title={t("Previous Maintenance Dates of", { name: selectedScopeLocal?.properties?.name })}
        selectedScope={selectedScopeLocal || {}}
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
