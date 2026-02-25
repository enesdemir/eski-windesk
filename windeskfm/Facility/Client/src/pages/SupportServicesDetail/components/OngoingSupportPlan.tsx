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
import { SignumDataTable, SignumGeneralDialog, SignumTableOverlayPanel } from "../../../components/SignumComponents";
import { useParentOfWorkingStatesQuery } from "../../../graphql/queries/workorder/maintenanceActivePlans.general.hooks";
import { useSupportParentOfWorkingStatesQuery } from "../../../graphql/queries/workorder/supportActivePlans.general.hooks";
import "../../../values/colors.scss";
import "../styles/progressBar.scss";

export const OngoingSupportPlan = () => {
  // const [contextMenuVisible, setContextMenuVisible] = useState<boolean>(false);
  const [selectedSchedulerData, setSelectedSchedulerData] = useState<any>(null);
  const [visible, setVisible] = useState(false);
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
  const routeParams = useParams<Record<string, string>>() as {
    id: string;
  };

  // ---------------------------------------------Get DATA
  const {
    data,
    loading,
    // error
  } = useSupportParentOfWorkingStatesQuery({
    variables: {
      where: {
        // realm: "IFM",
        realm: auth.auth.realm,
      }, // value for 'where'
      workflowTaskTypeTaskTypesWhere2: {
        type: "Support",
      }, // value for 'workflowTaskTypeTaskTypesWhere2'
      supportCurrentStateConnectionWhere2: {
        edge: {
          hasDone: false,
          isDeleted: false,
        },
        node: {
          SupportPlan_ALL: {
            id: ~~routeParams?.id as number,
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
    // value for 'parentOfWorkingStatesWhere2'
  });
  // -------------------------------------------use data
  const mapActiveSupportPlan = () => {
    const activeSupportPlan: any[] | undefined = [];

    // data?.workSpaces.map(({ parentOfWorkSpaces }) =>
    //   parentOfWorkSpaces.map(({ workflows }) =>
    //     workflows.map(({ parentOfWorkFlows }) =>
    //       parentOfWorkFlows.map(({ workflowTaskTypeTaskTypes }) => {
    //         if (workflowTaskTypeTaskTypes.length > 0) {
    //           workflowTaskTypeTaskTypes.map(({ workFlowsWorkflowTaskType }) =>
    //             workFlowsWorkflowTaskType.map(({ parentOfWorkingStates }) =>
    //               parentOfWorkingStates.map(({ parentOfStates }) =>
    //                 parentOfStates.map(({ maintenanceCurrentStateConnection }) => {
    //                   if (maintenanceCurrentStateConnection.edges.length > 0) {
    //                     maintenanceCurrentStateConnection.edges.map((items) => {
    //                       const item = items.node
    //                       const createdAt = moment(item.createdAt).format("DD.MM.YYYY")
    //                       item.preveiw.map(({ WorkSpaceMaintenanceMain }) =>
    //                         WorkSpaceMaintenanceMain.map(({ maintenanceMains, previewScheduler }) => {
    //                           const checkListName = previewScheduler[0].CheckList[0].name
    //                           maintenanceMains.map(({ FacilityStructures, Systems, Components }) => {
    //                             const totalCount = FacilityStructures.reduce((total, currentOb: any) => {
    //                               return total + currentOb?.willBeAppliedToFacilityStructuresAggregate?.count;
    //                             }, 0);
    //                             const clv = FacilityStructures.map(scope => scope?.willBeAppliedToFacilityStructures?.map(willBeApplied => (willBeApplied?.CheckListValue?.length)))?.flat(1)?.[0] ?? 0
    //                             //console.log(clv, "clv")
    //                             const totalCount2 = Systems.reduce((total, currentOb: any) => {
    //                               return total + currentOb?.willBeAppliedToSystemAggregate?.count;
    //                             }, 0);
    //                             const clv2 = Systems.map(scope => scope?.willBeAppliedToSystem?.map(willBeApplied => (willBeApplied?.CheckListValue?.length)))?.flat(1)?.[0] ?? 0

    //                             const totalCount3 = Components.reduce((total, currentOb: any) => {
    //                               return total + currentOb?.willBeAppliedToComponentsAggregate?.count;
    //                             }, 0);
    //                             const clv3 = Components.map(scope => scope?.willBeAppliedToComponents?.map(willBeApplied => (willBeApplied?.CheckListValue?.length)))?.flat(1)?.[0] ?? 0
    //                             //console.log(clv3, "clv")
    //                             activeMaintenancePlan.push({
    //                               id: item.id,
    //                               checkListName,
    //                               createdAt,
    //                               totalCount: totalCount + totalCount2 + totalCount3,
    //                               completedQuantity: 0 + clv + clv2 + clv3,
    //                             });
    //                           });
    //                         }),
    //                       );
    //                     });
    //                   }
    //                 }),
    //               ),
    //             ),
    //           );
    //         }
    //       }),
    //     ),
    //   ),
    // );

    data?.workSpaceMains.map(({ parentOfWorkSpaces }) =>
      parentOfWorkSpaces.map(({ workflows }) =>
        workflows.map(({ parentOfWorkFlows }) =>
          parentOfWorkFlows.map(({ taskType }) => {
            if (taskType.length > 0) {
              taskType.map(({ workFlowsWorkflowTaskType }) =>
                workFlowsWorkflowTaskType.map(({ parentOfWorkingStates }) =>
                  parentOfWorkingStates.map(({ parentOfStates }) =>
                    parentOfStates.map(({ supportCurrentStateConnection }) => {
                      if (supportCurrentStateConnection.edges.length > 0) {
                        supportCurrentStateConnection.edges.map((items) => {
                          const item = items.node;
                          const createdAt = moment(item.createdAt).format("DD.MM.YYYY");
                          const finishedCheckListsCount = item.CheckListValueAggregate?.count;

                          item.WorkSpaceSupportMain.map(({ supportMains, previewScheduler }) => {
                            const checkListName = previewScheduler[0].CheckList[0].name;
                            supportMains.map(({ FacilityStructures, Systems, Components }) => {
                              const totalCount = FacilityStructures.reduce((total, currentOb: any) => {
                                return total + currentOb?.willBeAppliedToFacilityStructuresAggregate?.count;
                              }, 0);
                              //console.log(clv, "clv")
                              const totalCount2 = Systems.reduce((total, currentOb: any) => {
                                return total + currentOb?.willBeAppliedToSystemAggregate?.count;
                              }, 0);

                              const totalCount3 = Components.reduce((total, currentOb: any) => {
                                return total + currentOb?.willBeAppliedToComponentsAggregate?.count;
                              }, 0);

                              activeSupportPlan.push({
                                id: item.id,
                                checkListName,
                                createdAt,
                                totalCount: totalCount + totalCount2 + totalCount3,
                                completedQuantity: finishedCheckListsCount,
                                taskCode: item.taskCode,
                              });
                            });
                          });
                        });
                      }
                    })
                  )
                )
              );
            }
          })
        )
      )
    );


    const unifiedData = uniqBy(activeSupportPlan, (obj: { id: any }) => obj.id);
    console.log({ activeSupportPlan });
    return unifiedData ?? [];
  };

  const memorizedActiveSupportPlan = useMemo(mapActiveSupportPlan, [data]);
  // const totalCountPer = ActiveSupportPlan.totalCount;

  return (
    <div className="card" style={{ width: "100%", color: "white" }}>
      <DataTable
        value={memorizedActiveSupportPlan}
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
        <Column field="checkListName" header={t("Checklist")}></Column>
        <Column field="createdAt" header={t("Opening Date")}></Column>
        <Column field="totalCount" header={t("Total (Quantity)")}></Column>
        <Column field="completedQuantity" header={t("Completed (Quantity)")}></Column>
        <Column
          field="completionPer"
          header={t("Completion %")}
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
