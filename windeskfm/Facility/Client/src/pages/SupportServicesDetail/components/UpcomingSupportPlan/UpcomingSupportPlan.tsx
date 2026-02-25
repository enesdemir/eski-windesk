import { t } from "i18next";
import moment from "moment";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { MenuItem } from "primereact/menuitem";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import { SignumGeneralDialog, SignumTableOverlayPanel } from "../../../../components/SignumComponents";
import { SignumConfirmDialog } from "../../../../components/SignumComponents/SignumConfirmDialog";

import {
  useSupportScopesLazyQuery,
  useSupportUpcomingPlansLazyQuery,
} from "../../../../graphql/queries/workorder/supportFuturePlans.general.hooks";
import useToast from "../../../../hooks/useToast";
import { ScopeComponentsTable } from "../ScopeTables/ScopeComponentsTable";
import RescheduleForm from "./RescheduleForm";
import { useCancelASupportTaskSchedulerMutation } from "../../../../graphql/mutations/workorder/supportTaskSchedule2.mutation.hooks";
import { convertServerLocalDateTime } from "../../../../utils/timezone.utils";
import { useAppSelector } from "../../../../app/hook";

export const UpcomingSupportPlan = () => {
  // const [contextMenuVisible, setContextMenuVisible] = useState<boolean>(false);
  const defaultWorkSpace = useAppSelector(
    (state: { defaultWorkSpace: { items: any } }) => state.defaultWorkSpace.items,
  );
  const [showScopeTable, setShowScopeTable] = useState<boolean>(false);
  const [showRecheduleForm, setShowRecheduleForm] = useState<boolean>(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [scopeType, setScopeType] = useState<string>("");
  const [selectedUpcomingTask, setSelectedUpcomingTask] = useState<any>();
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["name"],
    sortField: undefined,
    sortOrder: 1,
    filters: {},
  });
  const { toast } = useToast();
  const today = new Date();
  today.setSeconds(0, 0);

  const [cancelASupportTaskSchedulerMutation, { loading: updateAnnouncementLoading, error: updateAnnouncementError }] =
    useCancelASupportTaskSchedulerMutation();

  const handleList = () => {
    setShowScopeTable(true);
    // setContextMenuVisible(false);
  };

  const handleReschedule = () => {
    setShowRecheduleForm(true);
    // setContextMenuVisible(false);
  };

  const handleCancel = () => {
    setShowConfirm(true);
    // setContextMenuVisible(false);
  };

  const op = useRef<any>(null);

  const actionBodyTemplate = (rowData: any) => {
    const items: MenuItem[] = [
      {
        label: t("List"),
        command: () => {
          handleList();
        },
      },
      {
        label: t("Reschedule"),
        command: () => {
          handleReschedule();
        },
      },
      {
        label: t("Cancel"),
        command: () => {
          handleCancel();
        },
      },
    ];
    return (
      <div className="maintenance-detail-actions">
        <SignumTableOverlayPanel
          op={op}
          rowData={rowData}
          onClick={() => setSelectedUpcomingTask(rowData)}
          menuItems={items}
        />
      </div>
    );
  };
  const routeParams = useParams<Record<string, string>>() as {
    id: string;
  };

  // ---------------------------------------------

  const [
    getSupportScopes,
    {
      data: supportScopesData,
      loading: supportScopesLoading,
      // error: maintenanceScopesError,
      // refetch: maintenanceScopesRefetch,
    },
  ] = useSupportScopesLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        id: +routeParams?.id as number,
      },
    },
  });

  const handleGetSupportScopes = () => {
    getSupportScopes()
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  const newSupportScopes = (res: any) => {
    let scopeComponets: any = [];
    let scopeLocations: any = [];
    let scopeSystems: any = [];

    if (!res?.supportMains.length) return [];

    console.log(res, "res scope 555555555555555555");
    setScopeType(res?.supportMains[0]?.scopeType);
    if (res?.supportMains[0]?.scopeType === "component") {
      res?.supportMains[0]?.Components[0]?.willBeAppliedToComponents.forEach((item: any) => {
        scopeComponets.push(item?.componentOriginal?.properties);
      });
      return scopeComponets;
    }

    if (res?.supportMains[0]?.scopeType === "location") {
      res?.supportMains[0]?.FacilityStructures[0]?.willBeAppliedToFacilityStructures.forEach((item: any) => {
        scopeLocations.push(item?.facilityStructureOriginal?.properties);
      });
      return scopeLocations;
    }

    if (res?.supportMains[0]?.scopeType === "system") {
      res?.supportMains[0]?.Systems[0]?.willBeAppliedToSystem.forEach((item: any) => {
        scopeSystems.push(item?.SystemOriginal?.properties);
      });
      return scopeSystems;
    }
    return [];
  };

  const memorizedSupportScopes = useMemo(() => newSupportScopes(supportScopesData), [supportScopesData]);

  console.log(memorizedSupportScopes, "memorizedSupportScopesmemorizedSupportScopes");
  useEffect(() => {
    handleGetSupportScopes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // ---------------------------------------------Get DATA
  const [
    getUpcomingPlans,
    {
      data: upcomingPlanData,
      loading: upcomingPlanLoading,
      // error: upcomingPlanError,
      refetch: upcomingPlanRefetch,
    },
  ] = useSupportUpcomingPlansLazyQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      where: {
        supportMains_ALL: {
          id: +routeParams?.id as number,
        },
      },
      taskSchedulerWhere2: {
        edge: {
          dateTime_GTE: today.toISOString().replace("Z", ""),
        },
        node: {
          StatusConnection_SOME: {
            edge: {
              isDeleted: false,
            },
            node: {
              name: "Active",
            },
          },
        },
      },
    },
  });

  const handleGetUpcomingPlans = () => {
    getUpcomingPlans()
      .then((res: any) => {
        if (res?.error) {
          throw res.error;
        }
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };
  const newUpcomingPlans = (res: any) => {
    try {
      if (!res?.workSpaceSupportMains.length || !res?.workSpaceSupportMains[0]?.TaskSchedulerConnection.edges.length) {
        return [];
      }

      let upcomingPlanTasks = res?.workSpaceSupportMains[0]?.TaskSchedulerConnection?.edges.map((schedule: any) => {
        return {
          dateTime: moment(convertServerLocalDateTime(schedule.dateTime, defaultWorkSpace.timezone)).format(
            "DD.MM.YYYY",
          ),
          startTime: moment(convertServerLocalDateTime(schedule.dateTime, defaultWorkSpace.timezone)).format("HH:mm"),
          Checklist: schedule.node.parentSchedule[0]?.CheckList[0].name,
          schedulerId: schedule.node.id,
          status: schedule.node.Status[0].name,
        };
      });


      let filteredUpcomingPlanTasks = upcomingPlanTasks
        .filter((item: any) => item !== undefined && item !== null)
        .sort((a: { dateTime: string }, b: { dateTime: string }) => {
          // Parse the dates for comparison
          const dateA = moment(a.dateTime, "DD.MM.YYYY");
          const dateB = moment(b.dateTime, "DD.MM.YYYY");

          // Compare the years
          if (dateA.year() !== dateB.year()) {
            return dateA.year() - dateB.year();
          }

          // If years are equal, compare the months
          if (dateA.month() !== dateB.month()) {
            return dateA.month() - dateB.month();
          }

          // If months are equal, compare the days
          return dateA.date() - dateB.date();
        });
      return filteredUpcomingPlanTasks;
    } catch (e) {
      return [];
    }
  };
  const memorizedUpcomingPlans = useMemo(() => newUpcomingPlans(upcomingPlanData), [upcomingPlanData]);

  useEffect(() => {
    handleGetUpcomingPlans();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lazyParams]);

  // ---------------------------------------------Cancel a task scheduler

  const confirmAccept = () => {
    console.log(
      selectedUpcomingTask?.schedulerId,
      "selectedUpcomingTask?.schedulerIdselectedUpcomingTask?.schedulerId",
    );
    cancelASupportTaskSchedulerMutation({
      variables: {
        schedulerId: selectedUpcomingTask?.schedulerId,
      },
    })
      .then((res: any) => {
        setShowConfirm(false);
        upcomingPlanRefetch();
        if (res?.error) {
          throw res.error;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Support Task Canceled"),
          life: 3000,
        });
      })
      .catch((error: any) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 3000,
        });
      });
  };

  const scopeQTYTemplate = (rowData: any) => {
    return (
      <>
        {supportScopesLoading ? <i className="pi pi-spin pi-spinner" /> : <span>{memorizedSupportScopes.length}</span>}
      </>
    );
  };

  return (
    <>
      <SignumConfirmDialog
        message={t("Are you sure you want to cancel this maintenance task?")}
        header={t("Confirm")}
        showConfirm={showConfirm}
        setShowConfirm={setShowConfirm}
        confirmAccept={confirmAccept}
      />
      <div className="card" style={{ width: "100%" }}>
        <DataTable
          value={memorizedUpcomingPlans}
          className="w-full"
          paginator
          rows={10}
          rowsPerPageOptions={[10, 25, 50]}
          showGridlines
          tableStyle={{}}
          emptyMessage={t("No Data Found")}
          loading={upcomingPlanLoading}
        >
          <Column field="dateTime" header={t("Planed Date")}></Column>
          <Column field="startTime" header={t("Start Time")}></Column>
          <Column field="Checklist" header={t("Checklist")}></Column>
          <Column body={scopeQTYTemplate} header={t("Scope QTY")}></Column>
          <Column field="status" header={t("Status")}></Column>
          <Column
            body={actionBodyTemplate}
            bodyStyle={{ overflow: "visible", textAlign: "start" }}
            exportable={false}
            filter={false}
            header={t("Process")}
          />
        </DataTable>
      </div>
      <SignumGeneralDialog
        title={t("Scope") + " " + t(scopeType)}
        show={showScopeTable}
        setShow={setShowScopeTable}
        dialogStyle={{ width: "60vw", textTransform: "capitalize" }}
        // handleSubmit={() => {}}
      >
        <ScopeComponentsTable scopeType={scopeType} memorizedSupportScopes={memorizedSupportScopes} />
      </SignumGeneralDialog>
      {showRecheduleForm && (
        <RescheduleForm
          showRecheduleForm={showRecheduleForm}
          setShowRecheduleForm={setShowRecheduleForm}
          selectedUpcomingTask={selectedUpcomingTask}
          upcomingPlanRefetch={upcomingPlanRefetch}
        />
      )}
    </>
  );
};
