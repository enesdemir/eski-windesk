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
import { useSupportWorkSpacesQuery } from "../../../graphql/queries/workorder/supportCompletedPlans.general.hooks";
import "../styles/progressBar.scss";

export const CompletedSupportPlan = () => {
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
    data,
    loading,
    // error
  } = useSupportWorkSpacesQuery({
    variables: {
      where: {
        // realm: "IFM",
        realm: auth.auth.realm as unknown as any,
      },
      workflowTaskTypeTaskTypesWhere2: {
        type: "Support",
      },
      parentOfDoneStatesWhere2: {
        parentOfStatesConnection_SOME: {
          node: {
            supportCurrentStateConnection_SOME: {
              node: {
                WorkSpaceSupportMainConnection_SOME: {
                  node: {
                    supportMains_SOME: {
                      id: ~~routeParams?.id as number,
                    },
                  },
                },
              },
            },
          },
        },
      },
      "checkListValueAggregateWhere2": {
        "StatusConnection_SOME": {
          "edge": {
            "isDeleted": false
          },
          "node": {
            "code": "Finished",
          },
        },
      },
    },
  });

  // -------------------------------------------use data

  const mapCompletedSupportPlan = () => {
    const workSpaceMains = data?.workSpaceMains ?? [];
    console.log("workSpaceMains:", workSpaceMains);
    const completedSupportPlan: any[] = [];
    let checkListName = '-';

    workSpaceMains.forEach(({ parentOfWorkSpaces }: any) => {
      console.log("parentOfWorkSpaces:", parentOfWorkSpaces);
      parentOfWorkSpaces?.forEach(({ workflows }: any) => {
        console.log("workflows:", workflows);
        workflows?.forEach(({ parentOfWorkFlows }: any) => {
          console.log("parentOfWorkFlows:", parentOfWorkFlows);
          parentOfWorkFlows?.forEach(({ taskType }: any) => {
            console.log("taskType:", taskType);
            taskType?.forEach(({ workFlowsWorkflowTaskType }: any) => {
              console.log("workFlowsWorkflowTaskType:", workFlowsWorkflowTaskType);
              workFlowsWorkflowTaskType?.forEach(({ parentOfDoneStates }: any) => {
                console.log("parentOfDoneStates:", parentOfDoneStates);
                parentOfDoneStates?.forEach(({ parentOfStates }: any) => {
                  console.log("parentOfStates:", parentOfStates);
                  parentOfStates?.forEach(({ supportCurrentState }: any) => {
                    console.log("supportCurrentState:", supportCurrentState);
                    supportCurrentState?.forEach((item: any) => {
                      if (item?.SupportPlan?.length > 0) {
                        const finishedCheckListsCount = item?.CheckListValueAggregate?.count ?? 0;
                        const createdAt = moment(item?.createdAt).format("DD.MM.YYYY");
                        let totalFacilityCount = 0;
                        let totalSystemCount = 0;
                        let totalComponentCount = 0;

                        item?.SupportPlan?.forEach(({ FacilityStructures, Systems, Components, WorkSpaceSupportMains }: any) => {
                          if (WorkSpaceSupportMains?.[0]?.previewScheduler?.[0]?.CheckList?.[0]?.name) checkListName = WorkSpaceSupportMains?.[0]?.previewScheduler?.[0]?.CheckList?.[0]?.name;
                          console.log({ checkListName });

                          const scopes: { id: string; name: string, createdAt: string }[] = [];

                          FacilityStructures?.forEach((facility: any) => {
                            facility?.willBeAppliedToFacilityStructures?.forEach((structure: any) => {
                              scopes.push({ createdAt, id: structure.id, name: structure.name });
                            });
                          });

                          Systems?.forEach((system: any) => {
                            system?.willBeAppliedToSystem?.forEach((sys: any) => {
                              scopes.push({ createdAt, id: sys.id, name: sys.name });
                            });
                          });

                          Components?.forEach((component: any) => {
                            component?.willBeAppliedToComponents?.forEach((comp: any) => {
                              scopes.push({ createdAt, id: comp.id, name: comp.name });
                            });
                          });

                          totalFacilityCount = FacilityStructures?.reduce(
                            (total: number, currentOb: any) =>
                              total + (currentOb?.willBeAppliedToFacilityStructuresAggregate?.count ?? 0),
                            0
                          ) ?? 0;

                          totalSystemCount = Systems?.reduce(
                            (total: number, currentOb: any) =>
                              total + (currentOb?.willBeAppliedToSystemAggregate?.count ?? 0),
                            0
                          ) ?? 0;

                          totalComponentCount = Components?.reduce(
                            (total: number, currentOb: any) =>
                              total + (currentOb?.willBeAppliedToComponentsAggregate?.count ?? 0),
                            0
                          ) ?? 0;

                          completedSupportPlan.push({
                            id: item?.id,
                            createdAt,
                            scopes,
                            checkListName,
                            totalCount: totalFacilityCount + totalSystemCount + totalComponentCount,
                            completedQuantity: finishedCheckListsCount,
                            taskCode: item?.taskCode,
                          });
                        });
                      }
                    });
                  });
                });
              });
            });
          });
        });
      });
    });

    console.log("Completed Support Plans:", completedSupportPlan);
    const unifiedData = uniqBy(completedSupportPlan, (obj) => obj.id);
    console.log({ unifiedData });
    return unifiedData ?? [];
  };



  const memorizedCompletedSupportPlan = useMemo(mapCompletedSupportPlan, [data]);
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
        value={memorizedCompletedSupportPlan}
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
        <DataTable value={selectedSchedulerData?.scopes ?? []}>
          <Column field="id" header={t("Code")}></Column>
          <Column field="name" header={t("Name")}></Column>
          <Column field="createdAt" header={t("Start Date")}></Column>
        </DataTable>
      </SignumGeneralDialog>
    </div>
  );
};
