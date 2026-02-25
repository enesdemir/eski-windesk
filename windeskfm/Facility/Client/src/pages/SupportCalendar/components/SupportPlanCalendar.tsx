import React, { forwardRef, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import useToast from "../../../hooks/useToast";
import CustomCalendar from "@/pages/CustomCalendar/CustomCalendar";
import { useSupportPlanTaskQueryQuery } from "@/graphql/queries/hasura/supportPlanAllData.queries.general.hooks";
import { useAppSelector } from "@/app/hook";
import { useSupportsQuery } from "@/graphql/queries/workorder/supportTask.queries.general.hooks";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import moment from "moment";
import { useSupportMainNodesQuery } from "@/graphql/queries/workorder/support.queries.general.hooks";

export const SupportPlanCalendar = forwardRef(({}, ref: React.Ref<any>) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [events, setEvents] = useState<any[]>([]);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);
  const [hasLocations, setHasLocations] = useState(false);
  const [hasComponents, setHasComponents] = useState(false);
  const [hasSystems, setHasSystems] = useState(false);

  const {
    data: supportPlanAllData,
    loading: supportPlanLoading,
    error: supportPlanError,
  } = useSupportPlanTaskQueryQuery({
    variables: {
      where: {},
    },
  });


  const {
    data: scopeData,
    loading,
    error,
  } = useSupportMainNodesQuery({
    variables: {
      where: {
        language: language,
      },
      supportMainNodesWhere2: {
        isDeleted: false,
        realm: auth.auth.realm,
      },
      statusConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          language: language,
        },
      },
      supportMainWhere2: {
        isDeleted: false,
        id: Number(selectedEvent?.id),
      },
    },
  });

  const newScopeData = (res: any) => {
    if (!res?.supportMainNodes.length) return [];
    let supportMain = res?.supportMainNodes?.[0]?.SupportMain;
    return supportMain;
  };

  const scopesDataMemorized = useMemo(() => newScopeData(scopeData), [scopeData]);

  useEffect(() => {
    if (scopesDataMemorized) {
      setHasLocations(scopesDataMemorized[0]?.FacilityStructures?.[0]?.willBeAppliedToFacilityStructures?.length > 0);
      setHasComponents(scopesDataMemorized[0]?.Components?.[0]?.willBeAppliedToComponents?.length > 0);
      setHasSystems(scopesDataMemorized[0]?.Systems?.[0]?.willBeAppliedToSystem?.length > 0);
    }
  }, [scopesDataMemorized]);

  useEffect(() => {
    if (supportPlanAllData) {
      const formattedEvents = supportPlanAllData?.brdg_Support_Planed.map((task) => {
        let color = "#FFF3CD";
        let textColor = "#212121";

        if (task.Is_Overdue === 0) {
          color = "#F8D7DA";
          textColor = "#58151C"; //gecikmiş kırmızı
        } else {
          if (task.TaskStatus === "Completed") {
            color = "#C7E2C7";
            textColor = "#0a3622"; //tamamlanmış yeşil
          } else if (task.TaskStatus === "Ongoing") {
            color = "#f973167a";
            textColor = "#664D03"; //devam eden turuncu
          } else if (task.TaskStatus === "Upcoming") {
            color = "#FFF3CD";
            textColor = "#664d03"; //gelecek sarı
          }
        }

        return {
          id: task.SupportMain_Id.toString(),
          title: task.SupportMain_Name + (task.SupportTask_Code === null ? "" : " - " + task.SupportTask_Code),
          start: new Date(task.PlanedDate_Start),
          end: new Date(task.PlanedDate_End),
          status: task.TaskStatus.toLowerCase(),
          color: color,
          textColor: textColor,
          SupportTask_Id: task.SupportTask_Id,
          SupportTask_Code: task.SupportTask_Code,
          SupportTask_No: task.SupportTask_No,
          isOverdue: task.Is_Overdue,
        };
      });

      setEvents(formattedEvents);
    }
  }, [supportPlanAllData]);

  const handleEventClick = (event: any) => {
    setDetailDialogOpen(true);
    setSelectedEvent(event);
  };

  useEffect(() => {
    if (selectedEvent?.SupportTask_Id) {
      // setSelectedEvent(taskDetailData?.brdg_WorkOrder_Task);
    }
  }, [selectedEvent]);

  const responsibleUserTemplate = () => {
    const userInfos = scopesDataMemorized[0]?.createdbyUsers?.[0]?.userOriginal?.properties;
    return (
      <>
        {userInfos ? (
          <span>
            {userInfos?.firstName} {userInfos?.lastName}
          </span>
        ) : (
          "-"
        )}
      </>
    );
  };

  return (
    <div className="grid crud-demo" id="ComponentGrid">
      <div className="col-12" id="ComponentColumn">
        <div className="card" id="ComponentCard">
          <CustomCalendar
            events={events}
            onSelectEvent={handleEventClick}
            selectedEvent={selectedEvent}
            setSelectedEvent={setSelectedEvent}
          />
          {detailDialogOpen && (
            <SignumGeneralDialog
              show={detailDialogOpen}
              setShow={setDetailDialogOpen}
              title={selectedEvent?.title}
              dialogStyle={{ width: "40rem" }}
            >
              <div className="text-900 font-semibold mb-2 pt-1 pb-1" style={{ backgroundColor: "#f8f9fa" }}>
                {t("Planed Date")}
              </div>

              <div className="grid">
                <div className="col-6">
                  <div className="text-900 font-semibold mb-2">{t("Start-")}</div>
                  <p className="flex align-items-center m-0">
                    <i className="pi pi-fw pi-clock text-700 mr-2"></i>
                    <span>
                      {" "}
                      {moment(selectedEvent?.start).format("DD.MM.YYYY")} -{" "}
                      {moment(selectedEvent?.start).format("HH:mm")}
                    </span>
                  </p>
                </div>
                <div className="col-6">
                  <div className="text-900 font-semibold mb-2">{t("End-")}</div>
                  <p className="flex align-items-center m-0">
                    <i className="pi pi-fw pi-clock text-700 mr-2"></i>
                    <span>
                      {" "}
                      {moment(selectedEvent?.end).format("DD.MM.YYYY")} - {moment(selectedEvent?.end).format("HH:mm")}
                    </span>
                  </p>
                </div>
                <div className="col-12">
                  <div className="text-900 font-semibold mb-2">{t("Status")}</div>
                  <p className="flex align-items-center m-0">
                    <span
                      className="inline-flex flex-shrink-0 w-1rem h-1rem mr-2 border-circle"
                      style={{ backgroundColor: selectedEvent?.color }}
                    ></span>
                    <span>{t(selectedEvent?.status)}</span>
                  </p>
                </div>
              </div>
              {hasLocations && (
                <DataTable
                  value={scopesDataMemorized[0]?.FacilityStructures?.[0]?.willBeAppliedToFacilityStructures ?? []}
                  title={t("Scope")}
                >
                  <Column field="facilityStructureOriginal.properties.name" header={t("Name")}></Column>
                  <Column field="facilityStructureOriginal.properties.nodeType" header={t("Control List")}></Column>
                  <Column field="technician" body={responsibleUserTemplate} header={t("Responsible")}></Column>
                </DataTable>
              )}
              {hasComponents && (
                <DataTable
                  value={scopesDataMemorized[0]?.FacilityStructures?.[0]?.willBeAppliedToComponents ?? []}
                  title={t("Scope")}
                >
                  <Column field="componentOriginal.properties.name" header={t("Name")}></Column>
                  <Column field="componentOriginal.properties.nodeType" header={t("Control List")}></Column>
                  <Column field="technician" body={responsibleUserTemplate} header={t("Responsible")}></Column>
                </DataTable>
              )}
              {hasSystems && (
                <DataTable
                  value={scopesDataMemorized[0]?.FacilityStructures?.[0]?.willBeAppliedToSystem ?? []}
                  title={t("Scope")}
                >
                  <Column field="SystemOriginal.properties.name" header={t("Name")}></Column>
                  <Column field="SystemOriginal.properties.nodeType" header={t("Control List")}></Column>
                  <Column field="technician" body={responsibleUserTemplate} header={t("Responsible")}></Column>
                </DataTable>
              )}
            </SignumGeneralDialog>
          )}
        </div>
      </div>
    </div>
  );
});
