import moment from "moment";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { InputText } from "primereact/inputtext";
import { OverlayPanel } from "primereact/overlaypanel";
import { ProgressBar } from "primereact/progressbar";
import { ProgressSpinner } from "primereact/progressspinner";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";

import { useMaintenancesQuery } from "@/graphql/queries/workorder/maintenanceTask.queries.general.hooks";
import { useParentOfWorkingStatesQuery } from "@/graphql/queries/workorder/maintenanceActivePlans.general.hooks";
import { useAppSelector } from "@/app/hook";
import AssignedGroup from "../../components/AssignedGroup/AssignedGroup";
import UserInfo from "../../components/UserInfo/UserInfo";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";
import "../../styles/Summary.css";

interface Params {
  taskData: any;
  isShow?: boolean;
}

export const MaintenanceTaskSummary = ({ taskData }: Params) => {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);

  const { data: maintenanceTaskData, loading: maintenanceTaskLoading } = useMaintenancesQuery({
    variables: {
      where: {
        id: taskData?.id,
      },
      maintenanceTypeWhere2: {
        language: localStorage.getItem("i18nextLng"),
      },
      prioritiyWhere2: {
        language: localStorage.getItem("i18nextLng"),
      },
      responsibleUserConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      willBeAppliedToComponentsConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      willBeAppliedToFacilityStructuresConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      willBeAppliedToSystemConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
  });

  const getMaintenanceTasks = () => {
    return maintenanceTaskData?.maintenances?.[0]?.WorkSpaceMaintenanceMain;
  };

  const maintenanceTasksData = useMemo(() => getMaintenanceTasks(), [maintenanceTaskData]);

  const op = useRef<any>(null);

  const {
    data,
    loading,
    // error
  } = useParentOfWorkingStatesQuery({
    variables: {
      where: {
        realm: auth.auth.realm,
      },
      workflowTaskTypeTaskTypesWhere2: {
        type: "Maintenance",
      },
      maintenanceCurrentStateConnectionWhere2: {
        edge: {
          hasDone: false,
          isDeleted: false,
        },
        // "node": {
        //   "MaintenancePlan_ALL": {
        //     id: ~~routeParams?.id as number,
        //   }
        // }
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
  useEffect(() => {}, []);

  const mapActiveMaintenancePlan = () => {
    const activeMaintenancePlan: any[] | undefined = [];

    data?.workSpaceMains.map(({ parentOfWorkSpaces }) =>
      parentOfWorkSpaces.map(({ workflows }) =>
        workflows.map(({ parentOfWorkFlows }) =>
          parentOfWorkFlows.map(({ taskType }) => {
            if (taskType.length > 0) {
              taskType.map(({ workFlowsWorkflowTaskType }) =>
                workFlowsWorkflowTaskType.map(({ parentOfWorkingStates }) =>
                  parentOfWorkingStates.map(({ parentOfStates }) =>
                    parentOfStates.map(({ maintenanceCurrentStateConnection }) => {
                      if (maintenanceCurrentStateConnection?.edges.length > 0) {
                        maintenanceCurrentStateConnection?.edges.map((items) => {
                          const item = items?.node;
                          const createdAt = moment(item.createdAt).format("DD.MM.YYYY");
                          const finishedCheckListsCount = item?.CheckListValueAggregate?.count;

                          item.WorkSpaceMaintenanceMain.map(({ maintenanceMains, previewScheduler }) => {
                            const checkListName = previewScheduler?.[0]?.CheckList?.[0]?.name;
                            maintenanceMains.map(({ FacilityStructures, Systems, Components }) => {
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

                              activeMaintenancePlan.push({
                                id: item.id,
                                checkListName,
                                createdAt,
                                totalCount: totalCount + totalCount2 + totalCount3,
                                completedQuantity: finishedCheckListsCount,
                              });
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

    const filteredActiveMaintenancePlan = activeMaintenancePlan?.filter((item: any) => item?.id === taskData?.id)?.[0];
    return filteredActiveMaintenancePlan ?? [];
  };

  const memorizedActiveMaintenancePlan = useMemo(mapActiveMaintenancePlan, [data]);

  const getMaintenanceTaskScopes = () => {
    let mappedPlans = maintenanceTaskData?.maintenances?.[0]?.WorkSpaceMaintenanceMain[0]?.maintenanceMains?.map(
      (plan: any) => {
        const willBeAppliedToComponentReferenceIds =
          plan?.Components?.[0]?.willBeAppliedToComponentsConnection?.edges
            .map((item: any) => item?.node?.referenceId)
            .filter(Boolean) || [];

        const willBeAppliedToFacilityStructureReferenceIds =
          plan?.FacilityStructures?.[0]?.willBeAppliedToFacilityStructuresConnection?.edges
            .map((item: any) => item?.node?.referenceId)
            .filter(Boolean) || [];

        const responsibleUser =
          plan?.responsibleUserConnection?.edges?.map((item: any) => item?.node?.referenceId).filter(Boolean) || [];

        return {
          willBeAppliedToComponents: willBeAppliedToComponentReferenceIds,
          willBeAppliedToFacilityStructures: willBeAppliedToFacilityStructureReferenceIds,
          responsibleUser: responsibleUser,
        };
      },
    );

    return mappedPlans || [];
  };

  const memoizedMaintenanceTaskScopes = useMemo(() => getMaintenanceTaskScopes(), [maintenanceTaskData]);

  // Get Component information
  const allComponentReferenceIds = useMemo(() => {
    return maintenanceTaskData?.maintenances?.[0]?.WorkSpaceMaintenanceMain[0]?.maintenanceMains?.flatMap(
      (plan: any) => {
        return (
          plan?.Components?.[0]?.willBeAppliedToComponentsConnection?.edges
            ?.map((item: any) => item?.node?.referenceId)
            .filter(Boolean) || []
        );
      },
    );
  }, [maintenanceTaskData]);

  const { data: componentData, loading: componentLoading } = useGetAssetComponentsByIdMultiple(
    allComponentReferenceIds || [],
  );

  const getComponentData = (componentReferenceId: string) => {
    return componentData?.find((component) => component.id === Number(componentReferenceId)) || null;
  };

  // Get Space information

  const allFacilityStructureReferenceIds = useMemo(() => {
    return maintenanceTaskData?.maintenances?.[0]?.WorkSpaceMaintenanceMain[0]?.maintenanceMains?.flatMap(
      (plan: any) => {
        return (
          plan?.FacilityStructures?.[0]?.willBeAppliedToFacilityStructuresConnection?.edges
            ?.map((item: any) => item?.node?.referenceId)
            .filter(Boolean) || []
        );
      },
    );
  }, [maintenanceTaskData]);

  const { data: spaceData, loading: spaceLoading } = useGetSpacesByIdMultiple(allFacilityStructureReferenceIds || []);

  const getSpaceData = (spaceReferenceId: string) => {
    return spaceData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

  // Get responsible user information

  const allResponsibleUserReferenceIds = useMemo(() => {
    return maintenanceTaskData?.maintenances?.[0]?.WorkSpaceMaintenanceMain[0]?.maintenanceMains?.flatMap(
      (plan: any) => {
        return (
          plan?.responsibleUserConnection?.edges?.map((item: any) => item?.node?.referenceId).filter(Boolean) || []
        );
      },
    );
  }, [maintenanceTaskData]);

  const { data: responsibleUserData, loading: responsibleUserLoading } = useGetUsersByIdMultiple(
    allResponsibleUserReferenceIds || [],
  );

  const getResponsibleUserData = (userReferenceId: string) => {
    return responsibleUserData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  const finalMaintenanceTaskScopes = useMemo(() => {
    return Array.isArray(memoizedMaintenanceTaskScopes)
      ? memoizedMaintenanceTaskScopes.map((plan: any) => {
          const willBeAppliedToComponents = plan.willBeAppliedToComponents?.map((componentReferenceId: string) => {
            return getComponentData(componentReferenceId);
          });

          const willBeAppliedToFacilityStructures = plan.willBeAppliedToFacilityStructures?.map(
            (spaceReferenceId: string) => {
              return getSpaceData(spaceReferenceId);
            },
          );

          const responsibleUser = plan.responsibleUser?.map((userReferenceId: string) => {
            return getResponsibleUserData(userReferenceId);
          });

          return {
            ...plan,
            willBeAppliedToComponents: willBeAppliedToComponents || [],
            willBeAppliedToFacilityStructures: willBeAppliedToFacilityStructures || [],
            responsibleUser: responsibleUser || [],
          };
        })
      : [];
  }, [memoizedMaintenanceTaskScopes, componentData, spaceData, responsibleUserData]);

  return (
    <div className="grid">
      {maintenanceTaskLoading ? (
        <div className="col-12 text-center">
          <ProgressSpinner />
        </div>
      ) : (
        <div className="col-12 summary-card">
          <div className="grid">
            <div className="col-4">
              <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                {t("Name of Maintenance")}
              </h5>
              <InputText value={maintenanceTasksData?.[0]?.maintenanceMains?.[0]?.name?.toString()} disabled />
            </div>
            <div className="col-4">
              <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                {t("Start Date")}
              </h5>
              <InputText
                value={moment(maintenanceTasksData?.[0]?.previewScheduler?.[0]?.planStartDate).format("DD-MM-YYYY")}
                disabled
              />
            </div>
            <div className="col-4">
              <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                {t("End Date")}
              </h5>
              <InputText
                value={moment(maintenanceTasksData?.[0]?.previewScheduler?.[0]?.planEndDate).format("DD-MM-YYYY")}
                disabled
              />
            </div>
          </div>
          <div className="grid">
            <div className="col-4">
              <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                {t("Responsible")}
              </h5>
              {/* <InputText
                value={
                  maintenanceTasksData?.[0]?.maintenanceMains?.[0]?.createdbyUsers?.[0]?.userOriginal?.properties
                    ?.firstName +
                  " " +
                  maintenanceTasksData?.[0]?.maintenanceMains?.[0]?.createdbyUsers?.[0]?.userOriginal?.properties
                    ?.lastName
                }
                disabled
              /> */}
              <UserInfo userId={taskData?.requestedBy?.referenceId} />
            </div>
            <div className="col-4">
              <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                {t("Maintenance Type")}
              </h5>
              <InputText
                value={maintenanceTasksData?.[0]?.maintenanceMains?.[0]?.MaintenanceType?.[0]?.name?.toString()}
                disabled
              />
            </div>

            <div className="col-4">
              <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                {t("Priority")}
              </h5>
              <InputText value={taskData?.priority?.name} disabled />
            </div>
          </div>

          <div className="grid">
            <div className="col-4">
              <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                {t("Assigned Group")}
              </h5>
              <AssignedGroup
                workspaceId={taskData?.workspace?.id}
                workspaceGroupId={taskData?.currentState?.selectedUserGroupId}
              />
            </div>

            <div className="col-4">
              <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                {t("Assigned User")}
              </h5>
              <UserInfo userId={taskData?.assignedUser?.referenceId} />
            </div>

            <div className="col-4">
              <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                {t("Scope Type")}
              </h5>
              {Number(
                maintenanceTasksData?.[0]?.maintenanceMains?.[0]?.Components?.[0]?.willBeAppliedToComponentsConnection
                  ?.edges?.length,
              ) > 0 && (
                <>
                  <i
                    className={
                      "cursor-pointer pi pi-info-circle p-button-rounded p-button-secondary tooltip-button" +
                      `${maintenanceTasksData?.[0]?.maintenanceMains?.[0]?.id}`
                    }
                    style={{ color: "green" }}
                    onClick={(e) => op.current.toggle(e)}
                  />

                  {t("Components")}

                  <OverlayPanel ref={op} showCloseIcon dismissable={false}>
                    <div className="card m-3">
                      <DataTable
                        value={finalMaintenanceTaskScopes?.[0]?.willBeAppliedToComponents || []}
                        paginator
                        rows={5}
                        showGridlines
                      >
                        <Column field="name" header={t("Name")} sortable style={{ minWidth: "12rem" }} />
                        <Column field="spaceName" header={t("Space Name")} sortable style={{ minWidth: "12rem" }} />
                      </DataTable>
                    </div>
                  </OverlayPanel>
                </>
              )}

              {Number(
                maintenanceTasksData?.[0]?.maintenanceMains?.[0]?.FacilityStructures?.[0]
                  ?.willBeAppliedToFacilityStructuresConnection?.edges?.length,
              ) > 0 && (
                <>
                  <i
                    className={
                      "cursor-pointer pi pi-info-circle p-button-rounded p-button-secondary tooltip-button" +
                      `${maintenanceTasksData?.[0]?.maintenanceMains?.[0]?.id}`
                    }
                    style={{ color: "green" }}
                    onClick={(e) => op.current.toggle(e)}
                  />

                  {t("Locations")}

                  <OverlayPanel ref={op} showCloseIcon dismissable={false}>
                    <div className="card m-3">
                      <DataTable
                        value={finalMaintenanceTaskScopes?.[0]?.willBeAppliedToFacilityStructures || []}
                        paginator
                        rows={5}
                        showGridlines
                      >
                        <Column field="space.name" header={t("Name")} sortable style={{ minWidth: "12rem" }} />
                      </DataTable>
                    </div>
                  </OverlayPanel>
                </>
              )}

              {Number(
                maintenanceTasksData?.[0]?.maintenanceMains?.[0]?.Systems?.[0]?.willBeAppliedToSystemConnection?.edges
                  ?.length,
              ) > 0 && (
                <>
                  <i
                    className={
                      "cursor-pointer pi pi-info-circle p-button-rounded p-button-secondary tooltip-button" +
                      `${maintenanceTasksData?.[0]?.maintenanceMains?.[0]?.id}`
                    }
                    style={{ color: "green" }}
                    onClick={(e) => op.current.toggle(e)}
                  />
                  {t("Systems")}

                  <OverlayPanel ref={op} showCloseIcon dismissable={false}>
                    <div className="card m-3">
                      <DataTable value={[]} paginator rows={5} showGridlines>
                        <Column
                          field="SystemOriginal.properties.name"
                          header={t("Name")}
                          sortable
                          style={{ minWidth: "12rem" }}
                        />
                      </DataTable>
                    </div>
                  </OverlayPanel>
                </>
              )}
            </div>
          </div>

          <div className="grid">
            <div className="maintenance-progress-bar col-12">
              <h5 className="text-sm" style={{ marginBottom: "0.5em" }}>
                {t("Completion %")}
              </h5>
              <ProgressBar
                className="maintanence-progress-bar"
                value={
                  memorizedActiveMaintenancePlan?.completedQuantity &&
                  memorizedActiveMaintenancePlan?.totalCount &&
                  (memorizedActiveMaintenancePlan?.completedQuantity * 100) / memorizedActiveMaintenancePlan?.totalCount
                }
              ></ProgressBar>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
