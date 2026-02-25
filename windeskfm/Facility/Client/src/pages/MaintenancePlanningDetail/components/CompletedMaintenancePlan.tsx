import { t } from "i18next";
import { uniqBy } from "lodash";
import moment from "moment";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { MenuItem } from "primereact/menuitem";
import { ProgressBar } from "primereact/progressbar";
import React, { useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";

import { useAppSelector } from "../../../app/hook";
import { SignumGeneralDialog, SignumTableOverlayPanel } from "../../../components/SignumComponents";
import { useWorkSpacesQuery } from "../../../graphql/queries/workorder/maintenanceCompletedPlans.general.hooks";
import "../styles/progressBar.scss";
import { useMaintenanceMainsQuery } from "@/graphql/queries/workorder/maintenanceMain.general.hooks";

export const CompletedMaintenancePlan = () => {
  // const [contextMenuVisible, setContextMenuVisible] = useState<boolean>(false);
  const [visible, setVisible] = useState(false);

  const [selectedSchedulerData, setSelectedSchedulerData] = useState<any>(null);
  const auth = useAppSelector((state) => state.auth);
  const handleList = () => {
    console.log("List Pressed");
    // setContextMenuVisible(false);
    setVisible(!visible);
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
    ];
    return (
      <div className="maintenance-detail-actions">
        <SignumTableOverlayPanel
          op={op}
          rowData={rowData}
          onClick={() => setSelectedSchedulerData(rowData)}
          menuItems={items}
        />
      </div>
    );
  };

  // --------------------------------- Get Id From URL
  const routeParams = useParams<Record<string, string>>() as {
    id: string;
  };

  // ---------------------------------------------Get DATA
  const {
    data: maintenanceMain,
    loading: loadingMaintenanceMain,
    // error
  } = useMaintenanceMainsQuery({
    variables: {
      where: {
        id: ~~routeParams?.id as number,
      },
    },
  });
  const {
    data,
    loading,
    // error
  } = useWorkSpacesQuery({
    variables: {
      where: {
        // realm: "IFM",
        realm: auth.auth.realm as unknown as any,
      },
      workflowTaskTypeTaskTypesWhere2: {
        type: "Maintenance",
      },
      parentOfDoneStatesWhere2: {
        parentOfStatesConnection_SOME: {
          node: {
            maintenanceCurrentStateConnection_SOME: {
              node: {
                WorkSpaceMaintenanceMainConnection_SOME: {
                  node: {
                    maintenanceMains_SOME: {
                      id: ~~routeParams?.id as number,
                    },
                  },
                },
              },
            },
          },
        },
      },
      checkListValueAggregateWhere2: {
        StatusConnection_SOME: {
          edge: {
            isDeleted: false,
          },
          node: {
            code: "Finished",
          },
        },
      },
    },
  });

  // -------------------------------------------use data
  const mapCompletedMaintenancePlan = () => {
    const completedMaintenancePlan: any[] | undefined = [];

    data?.workSpaceMains.map(({ parentOfWorkSpaces }) =>
      parentOfWorkSpaces.map(({ workflows }) =>
        workflows.map(({ parentOfWorkFlows }) =>
          parentOfWorkFlows.map(({ taskType }) => {
            if (taskType.length > 0) {
              taskType.map(({ workFlowsWorkflowTaskType }) =>
                workFlowsWorkflowTaskType.map(({ parentOfDoneStates }) =>
                  parentOfDoneStates.map(({ parentOfStates }) =>
                    parentOfStates.map(({ maintenanceCurrentState }) => {
                      if (maintenanceCurrentState.length > 0) {
                        maintenanceCurrentState.map((item) => {
                          const finishedCheckListsCount = item.CheckListValueAggregate?.count;
                          const createdAt = moment(item.createdAt).format("DD.MM.YYYY");
                          item.WorkSpaceMaintenanceMain.map(({ previewScheduler, maintenanceMains }) => {
                            const checkListName = previewScheduler[0].CheckList[0].name;
                            maintenanceMains.map(({ FacilityStructures, Systems, Components }) => {
                              const totalCount = FacilityStructures.reduce((total, currentOb: any) => {
                                return total + currentOb?.willBeAppliedToFacilityStructuresAggregate?.count;
                              }, 0);

                              const totalCount2 = Systems.reduce((total, currentOb: any) => {
                                return total + currentOb?.willBeAppliedToSystemAggregate?.count;
                              }, 0);

                              const totalCount3 = Components.reduce((total, currentOb: any) => {
                                return total + currentOb?.willBeAppliedToComponentsAggregate?.count;
                              }, 0);
                              if (
                                maintenanceMain?.maintenanceMains[0]?.Tasks.some((task: any) => task.id === item.id)
                              ) {
                                completedMaintenancePlan.push({
                                  id: item.id,
                                  checkListName,
                                  createdAt,
                                  totalCount: totalCount + totalCount2 + totalCount3,
                                  completedQuantity: finishedCheckListsCount,
                                  taskCode: item.taskCode,
                                });
                              }
                            });
                          });
                        });
                      }
                    }),
                  ),
                ),
              );
            }
          }),
        ),
      ),
    );

    const unifiedData = uniqBy(completedMaintenancePlan, (obj) => obj.id);
    console.log({ unifiedData });
    return unifiedData ?? [];
  };

  const memorizedCompletedMaintenancePlan = useMemo(mapCompletedMaintenancePlan, [data]);
  const progressBarPer = () => {
    return (
      <div className="">
        <ProgressBar value={100}></ProgressBar>
      </div>
    );
  };
  return (
    <div className="card" style={{ width: "100%" }}>
      <DataTable
        value={memorizedCompletedMaintenancePlan}
        className="w-full"
        paginator
        rows={10}
        rowsPerPageOptions={[10, 25, 50]}
        showGridlines
        tableStyle={{}}
        emptyMessage={t("No Data Found")}
        loading={loading}
      >
        <Column field="id" header={t("Work Order No")} body={(rowData) => <span>{rowData.taskCode}</span>}></Column>
        <Column field="checkListName" header={t("Control List")}></Column>
        <Column field="createdAt" header={t("Start Date")}></Column>
        <Column field="totalCount" header={t("Total (Quantity)")}></Column>
        <Column field="completedQuantity" header={t("Completed (Quantity)")}></Column>
        <Column
          field="donePer"
          header={t("Done %")}
          body={(rowData) => (
            <div className="maintanence-progress-bar">
              <ProgressBar
                className="maintanence-progress-bar"
                value={(rowData.completedQuantity * 100) / rowData.totalCount}
              ></ProgressBar>
            </div>
          )}
        ></Column>
        <Column
          body={actionBodyTemplate}
          bodyStyle={{ overflow: "visible", textAlign: "start" }}
          exportable={false}
          filter={false}
          header={t("Process")}
        />
      </DataTable>

      <SignumGeneralDialog show={visible} setShow={setVisible} title={selectedSchedulerData?.id}>
        <DataTable>
          <Column field="locationCode" header={t("Location Code")}></Column>
          <Column field="locationName" header={t("Location Name")}></Column>
          <Column field="startDate" header={t("Start Date")}></Column>
        </DataTable>
      </SignumGeneralDialog>
    </div>
  );
};
