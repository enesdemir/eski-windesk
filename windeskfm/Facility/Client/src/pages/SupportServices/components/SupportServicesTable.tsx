import { t } from "i18next";
import moment from "moment";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { MenuItem } from "primereact/menuitem";
import { OverlayPanel } from "primereact/overlaypanel";
import { useEffect, useMemo, useRef, useState } from "react";
import { createSearchParams, useNavigate } from "react-router-dom";

import { useAppSelector } from "../../../app/hook";
import { SignumConfirmDialog, SignumTableOverlayPanel, SignumToolbar } from "../../../components/SignumComponents";
import { useCancelSupportPlansMutation } from "../../../graphql/mutations/workorder/support.mutations.hooks";
import { useSupportMainNodesQuery } from "../../../graphql/queries/workorder/support.queries.general.hooks";
import useToast from "../../../hooks/useToast";
import { MaintenanceAndSupportPlanDocumentsDialog } from "../../MaintenancePlanning/components/MaintenanceAndSupportPlanDocumentsDialog";
import {
  buildSupportMainWhere2,
  SupportPlanningSearchPanel,
  type SupportPlanningSearchFilters,
} from "./SupportPlanningSearchPanel";
import { MaintenancePlanShareDialog } from "../../MaintenancePlanning/components/MaintenancePlanShareDialog";
import { SupportServicesForm } from "../forms/SupportServicesForm";
import UserInfo from "@/pages/WorkOrderGraphQL/components/UserInfo/UserInfo";
import useGetUsersById from "@/hooks/useGetUsers";
import { convertToLocalDateTimeFromUTC } from "@/utils/timezone.utils";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";

export const SupportServicesTable = () => {
  const navigate = useNavigate();
  const [addLoading, setAddLoading] = useState<boolean>(true);
  const [addDia, setAddDia] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedSupportPlanning, setSelectedSupportPlanning] = useState<any>(null);
  const { toast } = useToast();
  const [shareVisible, setShareVisible] = useState<boolean>(false);

  const [shouldRefetch, setShouldRefetch] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedSupportService, setSelectedSupportService] = useState<any>(null);
  const [documentsVisible, setDocumentsVisible] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);
  const [overlayPanelData, setOverlayPanelData] = useState<any[]>([]);
  const [scopeType, setScopeType] = useState<string>("");
  const [showPreview, setShowPreview] = useState(false);

  const [user, setUser] = useState<any>(auth.auth);
  const language = useAppSelector((state) => state.language.language);
  const workspaceTimezone = useAppSelector((state) => state.defaultWorkSpace.items?.timezone);

  const [searchFilters, setSearchFilters] = useState<SupportPlanningSearchFilters>({
    type: null,
    scopeType: null,
    startDateRange: null,
    endDateRange: null,
    responsibleReferenceId: null,
    workflowName: "",
    statusCode: null,
  });

  function escapeRegExp(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  const supportMainWhere2 = useMemo(() => {
    return buildSupportMainWhere2(searchFilters, [], escapeRegExp, workspaceTimezone);
  }, [searchFilters, workspaceTimezone]);

  const userRealmRoles = user.realmRoles;

  const userRoles = userRealmRoles ? userRealmRoles.concat(user.roles) : user.roles;

  // ShouldRefetch will be here; get it from MaintenancePlanningTable when needed.

  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  useEffect(() => {
    if (defaultWorkSpace) {
      setAddLoading(false);
    }
  }, [defaultWorkSpace]);
  const {
    data: getSupportPlanningData,
    loading: getSupportPlanningLoading,
    refetch: getSupportPlanningRefetch,
  } = useSupportMainNodesQuery({
    variables: {
      where: {
        language: language,
      },
      supportMainNodesWhere2: {
        isDeleted: false,
        // realm: "IFM",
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
      supportMainWhere2,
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
    notifyOnNetworkStatusChange: true,
  });

  const [cancelSupportPlansMutation, { loading: updateAnnouncementLoading, error: updateAnnouncementError }] =
    useCancelSupportPlansMutation();

  // const {
  //   data: previewData,
  //   loading: previewLoading,
  //   error: previewError,
  //   refetch: previewRefetch,
  // } = usePreveiwsQuery({
  //   variables: {
  //     where: {
  //       isDeleted: false,
  //     },
  //   },
  // });

  // useEffect(() => { //? you can uncomment when the query that will be fetch with id is ready
  //   previewRefetch();
  // }, [selectedMaintenancePlanning]);

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderBy: "DESC",
    orderByColumn: ["updatedAt"],
    sortField: undefined,
    sortOrder: 0,
    filters: {},
  });

  const getSupportPlannings = () => {
    // return getSupportPlanningData?.supportMainNodes[0]?.SupportMain;

    let mappedPlans = getSupportPlanningData?.supportMainNodes[0]?.SupportMain.map((plan: any) => {
      const willBeAppliedToComponentReferenceIds =
        plan?.Components?.[0]?.willBeAppliedToComponentsConnection?.edges
          .map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || [];

      const willBeAppliedToFacilityStructureReferenceIds =
        plan?.FacilityStructures?.[0]?.willBeAppliedToFacilityStructuresConnection?.edges
          .map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || [];

      const responsibleUser = plan?.responsibleUser.map((item: any) => item?.referenceId).filter(Boolean) || [];

      return {
        willBeAppliedToComponents: willBeAppliedToComponentReferenceIds,
        willBeAppliedToFacilityStructures: willBeAppliedToFacilityStructureReferenceIds,
        responsibleUser: responsibleUser,
        id: plan?.id,
        name: plan?.name,
        key: plan?.key,
        description: plan?.description,
        startDate: plan?.startDate,
        endDate: plan?.endDate,
        status: plan?.StatusConnection?.edges?.[0]?.node,
        createdAt: plan?.createdAt,
        updatedAt: plan?.updatedAt,
        prioritiy: plan?.prioritiy,
        supportType: plan?.SupportType,
        workFlow: plan?.WorkSpaceSupportMains?.[0]?.workFlows,
        scopeType: plan?.scopeType,
      };
    });

    return mappedPlans || [];
  };

  const memoizedPlanningsData = useMemo(() => getSupportPlannings(), [getSupportPlanningData]);

  // Get Component information
  const allComponentReferenceIds = useMemo(() => {
    return getSupportPlanningData?.supportMainNodes?.[0]?.SupportMain?.flatMap((plan: any) => {
      return (
        plan?.Components?.[0]?.willBeAppliedToComponentsConnection?.edges
          ?.map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || []
      );
    });
  }, [getSupportPlanningData]);

  const { data: componentData, loading: componentLoading } = useGetAssetComponentsByIdMultiple(
    allComponentReferenceIds || [],
  );

  const getComponentData = (componentReferenceId: string) => {
    return componentData?.find((component) => component.id === Number(componentReferenceId)) || null;
  };

  // Get Space information

  const allFacilityStructureReferenceIds = useMemo(() => {
    return getSupportPlanningData?.supportMainNodes?.[0]?.SupportMain?.flatMap((plan: any) => {
      return (
        plan?.FacilityStructures?.[0]?.willBeAppliedToFacilityStructuresConnection?.edges
          ?.map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || []
      );
    });
  }, [getSupportPlanningData]);

  const { data: spaceData, loading: spaceLoading } = useGetSpacesByIdMultiple(allFacilityStructureReferenceIds || []);

  const getSpaceData = (spaceReferenceId: string) => {
    return spaceData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

  // Get responsible user information

  const allResponsibleUserReferenceIds = useMemo(() => {
    return getSupportPlanningData?.supportMainNodes?.[0]?.SupportMain?.flatMap((plan: any) => {
      return plan?.responsibleUser?.map((item: any) => item?.referenceId).filter(Boolean) || [];
    });
  }, [getSupportPlanningData]);

  const { data: responsibleUserData, loading: responsibleUserLoading } = useGetUsersByIdMultiple(
    allResponsibleUserReferenceIds || [],
  );

  const getResponsibleUserData = (userReferenceId: string) => {
    return responsibleUserData?.find((user) => user.referenceId === userReferenceId) || null;
  };

  const responsibleFilterOptions = useMemo(() => {
    const refIds = Array.from(new Set(allResponsibleUserReferenceIds || []));
    return refIds
      .map((refId) => {
        const u = responsibleUserData?.find((user) => user.referenceId === refId);
        const label = u
          ? [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || refId
          : refId;
        return { label, value: refId };
      })
      .filter((o) => o.value);
  }, [allResponsibleUserReferenceIds, responsibleUserData]);

  const scopeTypeOptions = useMemo(() => {
    const types = (memoizedPlanningsData || [])
      .map((p: any) => p?.scopeType)
      .filter(Boolean);
    const unique = Array.from(new Set(types)) as string[];
    return unique.map((v) => ({ label: v, value: v }));
  }, [memoizedPlanningsData]);

  const statusOptions = useMemo(() => {
    const items = (memoizedPlanningsData || [])
      .map((p: any) => p?.status)
      .filter(Boolean);
    const byCode = new Map<string, string>();
    items.forEach((s: any) => {
      const code = s?.code ?? s?.name;
      if (code && !byCode.has(code)) byCode.set(code, s?.name || code);
    });
    return Array.from(byCode.entries()).map(([value, label]) => ({ label, value }));
  }, [memoizedPlanningsData]);

  const finalMappedPlans = useMemo(() => {
    return Array.isArray(memoizedPlanningsData)
      ? memoizedPlanningsData.map((plan: any) => {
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
  }, [memoizedPlanningsData, componentData, spaceData, responsibleUserData]);

  useEffect(() => {
    if (shouldRefetch) {
      getSupportPlanningRefetch();
    }
  }, [shouldRefetch]);

  const handleCancel = (rowData: any) => {
    setShowConfirm(true);
  };
  const handleDetail = () => {
    navigate({
      // pathname: `${selectedMaintenancePlanning?.id}`,
      pathname: `${selectedSupportService?.id}`,
      search: createSearchParams({
        selectedSupportServiceID: selectedSupportService?.key,
        selectedSupportServiceName: selectedSupportService?.name,
      }).toString(),
    });
  };

  // const handleDocuments = () => {
  //   setDocumentsVisible(true);
  // };

  const renderCell = (rowData: any, column: any) => {
    const value = rowData[column.field];
    return value || value === 0 ? value : "-";
  };

  const handleDocuments = () => {
    setDocumentsVisible(true);
  };

  const endDateTemplate = (rowData: any) => {
    return <span>{rowData?.endDate ? convertToLocalDateTimeFromUTC(rowData?.endDate, timeZone, false) : "-"}</span>;
  };

  const responsibleTemplate = (rowData: any) => {
    const userData = rowData?.responsibleUser?.[0];

    if (userData) {
      let user = '-';
      if (userData?.firstName && userData?.lastName) {
        user = `${userData.firstName} ${userData.lastName}`;
      } else if (userData?.username) {
        user = userData.username;
      } else if (userData?.name) {
        user = userData.name;
      }

      return <span>{user}</span>;
    }

    return <span>-</span>;
  };

  const startDateTemplate = (rowData: any) => {
    return <span>{rowData?.startDate ? convertToLocalDateTimeFromUTC(rowData?.startDate, timeZone, false) : "-"}</span>;
  };

  const workflowTemplate = (rowData: any) => {
    // if (rowData.WorkSpaceMaintenanceMains.length > 0) {
    // }
    const workflowName = rowData?.workFlow?.length > 0 && rowData?.workFlow?.[0]?.name;

    const workflowValue = workflowName ? workflowName : "-";

    return <span>{workflowValue}</span>;
  };

  const pmScopeTemplate = (rowData: any, column: any) => {
    const field = column?.field;
    const value = rowData?.[field];

    // const header = (
    //   <img
    //     alt="Card"
    //     src={
    //       rowData?.imagesOfParent?.[0].url ||
    //       (rowData?.images?.filter((row: any) => (row?.main === true ? setComponentImageUrl(row.url) : null)) &&
    //         componentImageUrl)
    //     }
    //   />
    // );
    // setScopeType(rowData?.scopeType);
    const hasLocations = rowData?.willBeAppliedToFacilityStructures?.length > 0;
    const hasComponents = rowData?.willBeAppliedToComponents?.length > 0;
    const hasSystems = rowData?.Systems?.[0]?.willBeAppliedToSystem?.length > 0;

    // const imageBody = (rowData: any) => {
    //   const componentImageUrl = rowData.componentOriginal?.properties?.images?.[0]?.url;
    //   return <img src={componentImageUrl} alt={rowData.image} className="w-4rem shadow-1" />;
    // };

    const scopeValue =
      hasLocations || hasComponents || hasSystems ? (
        <div>
          {hasLocations && (
            <div
              className="cursor-pointer"
              onClick={(e) => {
                setOverlayPanelData(rowData?.willBeAppliedToFacilityStructures);
                op.current.toggle(e);
                setScopeType("location");
              }}
            >
              <i
                className="pi pi-info-circle p-button-rounded p-button-secondary tooltip-button"
                style={{ color: "green" }}
              />

              {t("Locations")}
            </div>
          )}
          {hasComponents && (
            <div
              className="cursor-pointer"
              onClick={(e) => {
                setOverlayPanelData(rowData?.willBeAppliedToComponents);
                op.current.toggle(e);
                setScopeType("component");
              }}
            >
              <i
                className="pi pi-info-circle p-button-rounded p-button-secondary tooltip-button"
                style={{ color: "green" }}
              />
              {t("Components")}
            </div>
          )}
          {hasSystems && (
            <div
              className="cursor-pointer"
              onClick={(e) => {
                setOverlayPanelData(rowData?.Systems?.[0]?.willBeAppliedToSystem);
                op.current.toggle(e);
                setScopeType("system");
              }}
            >
              <i
                className="pi pi-info-circle p-button-rounded p-button-secondary tooltip-button"
                style={{ color: "green" }}
              />
              {t("Systems")}
            </div>
          )}
        </div>
      ) : (
        "-"
      );

    return scopeValue;
  };

  const supportTypeTemplate = (rowData: any) => {
    const typeName = rowData.supportType?.[0]?.name;

    const supportTypeValue = typeName ? typeName : "-";

    return <span>{supportTypeValue}</span>;
  };

  const op = useRef<any>(null);

  const actionBodyTemplate = (rowData: any) => {
    const items: MenuItem[] = [
      {
        label: t("Edit"),
        command: () => {
          // handleCancel();
          setSelectedSupportPlanning(rowData);
          setEditDia(true);
        },
        disabled: false,
      },

      {
        label: t("Cancel"),
        command: () => {
          handleCancel(rowData);
        },
      },
      {
        label: t("Duplicate"),
        command: () => {
          // handleCancel();
        },
        disabled: true,
      },
      {
        label: t("Summary"),
        command: () => {
          setSelectedSupportService(rowData);
          handleDetail();
        },
      },
      {
        label: t("Documents"),
        command: () => {
          setSelectedSupportService(rowData);
          handleDocuments();
        },
      },
      // {
      //   label: t("Share"),
      //   command: () => {
      //     handleShare();
      //   },
      // },
    ];
    return (
      <div className="maintenance-detail-actions">
        <SignumTableOverlayPanel
          op={op}
          rowData={rowData}
          onClick={() => setSelectedSupportService(rowData)}
          menuItems={items}
        />
      </div>
    );
  };
  const priorityTemplate = (rowData: any) => {
    const priorityData = rowData?.prioritiy?.filter((p: any) => p.language === localStorage.getItem("i18nextLng"));
    const priorityName = priorityData?.[0]?.name;
    const priorityValue = priorityName ? priorityName : "-";

    return (
      <span
      // className="customer-badge status-unqualified"
      >
        {priorityValue}
      </span>
    );
  };

  const statusTemplate = (rowData: any) => {
    return <span>{rowData?.status?.name}</span>;
  };

  const filterApplyTemplate = (options: any) => {
    return (
      <Button
        type="button"
        icon="pi pi-check"
        label={t("Apply")}
        onClick={options.filterApplyCallback}
        className="p-button-sm"
      />
    );
  };

  const filterClearTemplate = (options: any) => {
    return (
      <Button
        type="button"
        icon="pi pi-times"
        label={t("Clear")}
        onClick={() => options.filterClearCallback()}
        className="p-button-text"
      />
    );
  };

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

  // ScopeType component's DataTable spaceName template
  const componentSpaceNameTemplate = (rowData: any) => {
    const spaceName = rowData?.spaceName;
    const spaceNameValue = spaceName ? spaceName : "-";
    return <span>{spaceNameValue}</span>;
  };
  // ------------------------------------ Cancel Support Plan
  const confirmAccept = () => {
    cancelSupportPlansMutation({
      variables: {
        supportMainIds: [selectedSupportService?.id],
      },
    })
      .then((res: any) => {
        setShowConfirm(false);
        getSupportPlanningRefetch();
        if (res?.error) {
          throw res.error;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Support Service Canceled"),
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
  return (
    <>
      <SignumToolbar
        addLoading={addLoading}
        addTitle={t("Add Support Planning")}
        fieldString={t("Support Planning")}
        // handleImport={() => setImportDia(true)}
        // handleExport={() => setExportDia(true)}
        handleAdd={() => setAddDia(true)}
      />
      <SignumConfirmDialog
        message={t("Are you sure you want to cancel this support plan?")}
        header={t("Confirm")}
        showConfirm={showConfirm}
        setShowConfirm={setShowConfirm}
        confirmAccept={confirmAccept}
      />
      <SupportPlanningSearchPanel
        filters={searchFilters}
        setFilters={setSearchFilters}
        onApply={() => getSupportPlanningRefetch()}
        onClear={() =>
          setSearchFilters({
            type: null,
            scopeType: null,
            startDateRange: null,
            endDateRange: null,
            responsibleReferenceId: null,
            workflowName: "",
            statusCode: null,
          })
        }
        responsibleOptions={responsibleFilterOptions}
        scopeTypeOptions={scopeTypeOptions}
        statusOptions={statusOptions}
      />
      <div className="card">
        <DataTable
          value={finalMappedPlans || []}
          tableStyle={{ minWidth: "50rem" }}
          showGridlines
          loading={getSupportPlanningLoading}
          emptyMessage={t("Support Service Not Found")}
          // selectionMode="single"
          // onDoubleClick={(e) => {
          //   setShowPreview(true);
          // }}
          onSelectionChange={(e) => setSelectedSupportPlanning(e?.value)}
          paginator
          // onPage={lazyParams.onPage}
          // onSort={lazyParams.onSort}
          rowsPerPageOptions={[10, 25, 50]}
          rows={10}
          totalRecords={getSupportPlanningData?.supportMainNodes[0].SupportMain.length}
          currentPageReportTemplate={t("Showing {first} to {last} of {totalRecords} records")}
          paginatorTemplate="CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown"
        >
          <Column
            field="name"
            header={t("Support Name")}
            body={renderCell}
            sortable
            filter
            filterPlaceholder="Search"
            filterApply={filterApplyTemplate}
            filterClear={filterClearTemplate}
            filterMatchModeOptions={matchModes}
            showAddButton={false}
            showFilterOperator={false}
          ></Column>
          <Column body={supportTypeTemplate} header={t("Type")}></Column>
          {/* <Column body={priorityTemplate} header={t("Priority")}></Column> */}
          <Column body={pmScopeTemplate} header={t("Scope Type")}></Column>
          <Column body={startDateTemplate} header={t("Start Date")}></Column>
          <Column body={endDateTemplate} header={t("End Date")}></Column>
          <Column body={responsibleTemplate} header={t("Responsible")}></Column>
          <Column body={workflowTemplate} header={t("Work Flow")}></Column>
          <Column body={statusTemplate} header={t("Status")}></Column>
          <Column
            body={actionBodyTemplate}
            bodyStyle={{ overflow: "visible", textAlign: "center" }}
            exportable={false}
            filter={false}
            header={t("Actions")}
          />
        </DataTable>
      </div>
      {addDia || editDia ? (
        <SupportServicesForm
          addDia={addDia}
          setAddDia={setAddDia}
          editDia={editDia}
          setEditDia={setEditDia}
          setSubmitted={setSubmitted}
          submitted={submitted}
          shouldRefetch={shouldRefetch}
          setShouldRefetch={setShouldRefetch}
          selectedSupportPlanning={selectedSupportPlanning}
        />
      ) : null}
      <Dialog
        id="StructureDetailDialog"
        header={selectedSupportPlanning?.name}
        visible={showPreview}
        position={"right"}
        modal={false}
        style={{ width: "30vw" }}
        onHide={() => {
          setShowPreview(false);
          // setDisplayKey("");
        }}
        resizable
      >
        <div className="field">
          <div className="field">
            <h5 className="block">{t("Description")}</h5>
            <p id="CategoryP">{selectedSupportPlanning?.description}</p>
          </div>

          <div className="field">
            <h5 className="block">{t("Support Plan Created Date")}</h5>
            {/* <p id="CategoryP">
              {moment(
                mockData?.maintenanceMainNodes[0]?.MaintenanceMain[0]?.WorkSpaceMaintenanceMains[0]?.previews
                  ?.taskStartDate,
              ).format("DD.MM.YYYY  hh:mm")}
            </p> */}
          </div>
        </div>
      </Dialog>
      {console.log(selectedSupportService, "planning upport selectedSupportPlanning")}

      {documentsVisible ? (
        <MaintenanceAndSupportPlanDocumentsDialog
          setDocumentsVisible={setDocumentsVisible}
          documentsVisible={documentsVisible}
          selectedPlanningKey={selectedSupportService?.key}
          planType="support"
        />
      ) : null}

      <MaintenancePlanShareDialog
        setShareVisible={setShareVisible}
        shareVisible={shareVisible}
        selectedMaintenancePlanning={selectedSupportPlanning}
      />
      <OverlayPanel ref={op} showCloseIcon dismissable={false}>
        <div className="card m-3">
          {scopeType === "component" ? (
            <DataTable value={overlayPanelData} paginator rows={5} showGridlines>
              <Column field="name" header={t("Name")} sortable style={{ minWidth: "12rem" }} />
              {/* <Column
                header={t("Image")}
                body={
                  <img
                    src={overlayPanelData.componentOriginal?.properties?.images?.[0]?.url}
                    alt={rowData.image}
                    className="w-4rem shadow-1"
                  />
                }
              ></Column> */}
              <Column
                field="spaceName"
                body={componentSpaceNameTemplate}
                header={t("Location No")}
                sortable
                style={{ minWidth: "12rem" }}
              />
            </DataTable>
          ) : null}
          {scopeType === "location" ? (
            <DataTable value={overlayPanelData} paginator rows={5} showGridlines>
              <Column field="space.name" header={t("Name")} sortable style={{ minWidth: "12rem" }} />
            </DataTable>
          ) : null}
          {scopeType === "system" ? (
            <DataTable value={overlayPanelData} paginator rows={5} showGridlines>
              <Column
                field="SystemOriginal.properties.name"
                header={t("Name")}
                sortable
                style={{ minWidth: "12rem" }}
              />
            </DataTable>
          ) : null}
        </div>
      </OverlayPanel>
    </>
  );
};
