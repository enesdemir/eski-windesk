import { useEffect, useMemo, useRef, useState } from "react";
import moment from "moment";
import { FilterMatchMode } from "primereact/api";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Dialog } from "primereact/dialog";
import { MenuItem } from "primereact/menuitem";
import { OverlayPanel } from "primereact/overlaypanel";
import { useTranslation } from "react-i18next";
import { createSearchParams, useNavigate } from "react-router-dom";

import { useAppSelector } from "../../../app/hook";
import {
  SignumConfirmDialog,
  SignumDataTable,
  SignumTableOverlayPanel,
  SignumToolbar,
} from "../../../components/SignumComponents";
import { useCancelMaintenancePlansMutation } from "../../../graphql/mutations/workorder/maintenance.mutation.hooks";
import { useMaintenanceMainNodesQuery } from "../../../graphql/queries/workorder/maintenance.queries.general.hooks";
import useToast from "../../../hooks/useToast";
import { MaintenancePlanningForm } from "../forms/MaintenancePlanningForm";
import "../styles/maintenance.css";
import { MaintenanceAndSupportPlanDocumentsDialog } from "./MaintenanceAndSupportPlanDocumentsDialog";
import { MaintenancePlanShareDialog } from "./MaintenancePlanShareDialog";
import {
  buildMaintenanceMainWhere2,
  MaintenancePlanningSearchFilters,
  MaintenancePlanningSearchPanel,
} from "./MaintenancePlanningSearchPanel";
import { SignumColumn } from "../../../components/SignumComponents/SignumDataTable";
import { convertServerLocalDateTime } from "@/utils/timezone.utils";
import useGetUsersById from "@/hooks/useGetUsers";
import useGetAssetComponentsByIdMultiple from "@/hooks/useGetAssetComponentsMultiple";
import useGetSpacesByIdMultiple from "@/hooks/useGetSpacesMultiple";
import useGetUsersByIdMultiple from "@/hooks/useGetUsersMultiple";

export const MaintenancePlanningTable = () => {
  // Maintenance Planinig Table
  const { t } = useTranslation(["common"]);
  const navigate = useNavigate();
  const auth = useAppSelector((state) => state.auth);
  const dtRef = useRef<any>(null);

  const [addDia, setAddDia] = useState<boolean>(false);
  const [addLoading, setAddLoading] = useState<boolean>(true);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [selectedMaintenancePlanning, setSelectedMaintenancePlanning] = useState<any>(null);
  const [shouldRefetch, setShouldRefetch] = useState(false);
  const [shareVisible, setShareVisible] = useState<boolean>(false);
  const [documentsVisible, setDocumentsVisible] = useState<boolean>(false);
  const [overlayPanelData, setOverlayPanelData] = useState<any[]>([]);
  const [scopeType, setScopeType] = useState<string>("");
  const language = useAppSelector((state) => state.language.language);
  const workspaceTimezone = useAppSelector((state) => state.defaultWorkSpace.items?.timezone);
  const { toast } = useToast();
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  let refColumnSearchField: any = useRef("name_CONTAINS");
  const [searchKey, setSearchKey] = useState("");
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [selectSearchType, setselectSearchType] = useState<string>("MATCHES");
  const initialSearchFilters: MaintenancePlanningSearchFilters = {
    type: null,
    startDateRange: null,
    endDateRange: null,
    responsibleReferenceId: null,
    workflowName: "",
  };
  const [searchFilters, setSearchFilters] = useState<MaintenancePlanningSearchFilters>(initialSearchFilters);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["name"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const columnSearch =
    columnSearchKey === ""
      ? null
      : selectSearchType == "MATCHES"
        ? { [`${refColumnSearchField.current}`]: `(?i).*${escapeRegExp(columnSearchKey)}.*` }
        : { [`${refColumnSearchField.current}`]: columnSearchKey };

  const generalSearch =
    searchKey === ""
      ? null
      : [
        {
          name_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
        },
        {
          scopeType_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
        },
      ];

  const orPart = [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])].filter(Boolean);
  const maintenanceMainWhere2Built = buildMaintenanceMainWhere2(
    searchFilters,
    orPart,
    escapeRegExp,
    workspaceTimezone,
  );

  const {
    data: getMaintenancePlanningData,
    loading: getMaintenancePlanningLoading,
    refetch: getMaintenancePlanningRefetch,
  } = useMaintenanceMainNodesQuery({
    variables: {
      maintenanceMainOptions2: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        sort: [
          {
            [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? "DESC" : "ASC",
          },
        ],
      },

      where: {
        isDeleted: false,
        language: language,
      },
      maintenanceMainNodesWhere2: {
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
      maintenanceMainWhere2: maintenanceMainWhere2Built,
      maintenanceMainAggregateWhere2: maintenanceMainWhere2Built,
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
      }
    },
    notifyOnNetworkStatusChange: true,
  });

  const [cancelMaintenancePlansMutation, { loading: updateAnnouncementLoading, error: updateAnnouncementError }] =
    useCancelMaintenancePlansMutation();

  const getMaintencaPlannings = () => {
    // return getMaintenancePlanningData?.maintenanceMainNodes[0]?.MaintenanceMain;

    let mappedPlans = getMaintenancePlanningData?.maintenanceMainNodes?.[0]?.MaintenanceMain?.map((plan: any) => {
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
        maintenanceType: plan?.MaintenanceType,
        workFlow: plan?.WorkSpaceMaintenanceMains?.[0]?.workFlows,
      };
    });

    return mappedPlans || [];
  };

  const memoizedPlanningsData = useMemo(() => getMaintencaPlannings(), [getMaintenancePlanningData]);

  // Get Component information
  const allComponentReferenceIds = useMemo(() => {
    return getMaintenancePlanningData?.maintenanceMainNodes?.[0]?.MaintenanceMain?.flatMap((plan: any) => {
      return (
        plan?.Components?.[0]?.willBeAppliedToComponentsConnection?.edges
          ?.map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || []
      );
    });
  }, [getMaintenancePlanningData]);

  const { data: componentData, loading: componentLoading } = useGetAssetComponentsByIdMultiple(
    allComponentReferenceIds || [],
  );

  const getComponentData = (componentReferenceId: string) => {
    return componentData?.find((component) => component.id === Number(componentReferenceId)) || null;
  };

  // Get Space information

  const allFacilityStructureReferenceIds = useMemo(() => {
    return getMaintenancePlanningData?.maintenanceMainNodes?.[0]?.MaintenanceMain?.flatMap((plan: any) => {
      return (
        plan?.FacilityStructures?.[0]?.willBeAppliedToFacilityStructuresConnection?.edges
          ?.map((item: any) => item?.node?.referenceId)
          .filter(Boolean) || []
      );
    });
  }, [getMaintenancePlanningData]);

  const { data: spaceData, loading: spaceLoading } = useGetSpacesByIdMultiple(allFacilityStructureReferenceIds || []);

  const getSpaceData = (spaceReferenceId: string) => {
    return spaceData?.find((space) => space.space.id === Number(spaceReferenceId)) || null;
  };

  // Get responsible user information

  const allResponsibleUserReferenceIds = useMemo(() => {
    return getMaintenancePlanningData?.maintenanceMainNodes?.[0]?.MaintenanceMain?.flatMap((plan: any) => {
      return plan?.responsibleUser?.map((item: any) => item?.referenceId).filter(Boolean) || [];
    });
  }, [getMaintenancePlanningData]);

  const { data: responsibleUserData, loading: responsibleUserLoading } = useGetUsersByIdMultiple(
    allResponsibleUserReferenceIds || [],
  );

  const responsibleFilterOptions = useMemo(() => {
    if (!responsibleUserData?.length) return [];
    const seen = new Set<string>();
    return responsibleUserData
      .filter((u: any) => u?.referenceId && !seen.has(u.referenceId) && seen.add(u.referenceId))
      .map((u: any) => ({
        label:
          [u.firstName, u.lastName].filter(Boolean).join(" ") || u.username || u.name || u.referenceId,
        value: u.referenceId,
      }));
  }, [responsibleUserData]);

  const getResponsibleUserData = (userReferenceId: string) => {
    return responsibleUserData?.find((user) => user.referenceId === userReferenceId) || null;
  };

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
      getMaintenancePlanningRefetch();
    }
  }, [shouldRefetch]);

  const defaultWorkSpace = useAppSelector((state) => state.defaultWorkSpace.items);

  useEffect(() => {
    if (defaultWorkSpace) {
      setAddLoading(false);
    }
  }, [defaultWorkSpace]);

  const handleCancel = (rowData: any) => {
    setShowConfirm(true);
  };

  // const handleShare = () => {
  //   setShareVisible(true);
  // };

  const handleDetail = () => {
    navigate({
      pathname: `${selectedMaintenancePlanning?.id}`,
      search: createSearchParams({
        selectedMaintenancePlanningID: selectedMaintenancePlanning?.key,
        selectedMaintenancePlanningName: selectedMaintenancePlanning?.name,
      }).toString(),
    });
  };
  const handleDocuments = () => {
    setDocumentsVisible(true);
  };

  const renderCell = (rowData: any, column: any) => {
    const value = rowData[column.field];
    return value || value === 0 ? value : "-";
  };

  const endDateTemplate = (rowData: any) => {
    const endDate = rowData?.endDate;
    const endDateValue = endDate
      ? moment(convertServerLocalDateTime(endDate, defaultWorkSpace.timezone)).format("DD.MM.YYYY")
      : "-";
    return <span>{endDateValue}</span>;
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
    const startDate = rowData?.startDate;
    const startDateValue = startDate
      ? moment(convertServerLocalDateTime(startDate, defaultWorkSpace.timezone)).format("DD.MM.YYYY")
      : "-";
    // dsetDenemeData(...denemeData, date:startDate)
    return <span>{startDateValue}</span>;
  };

  const workflowTemplate = (rowData: any) => {
    // if (rowData.WorkSpaceMaintenanceMains.length > 0) {
    //   console.log(rowData.WorkSpaceMaintenanceMains[0].workFlows[0].name, "mfkvmfkvmfkvmkfdmvkfdmvfdkvf");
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

  const maintenanceTypeTemplate = (rowData: any) => {
    const typeName = rowData?.maintenanceType?.[0]?.name;

    const maintenanceTypeValue = typeName ? typeName : "-";

    return <span>{maintenanceTypeValue}</span>;
  };

  const op = useRef<any>(null);

  // const handleEdit = (rowData: any) => {
  //   setSelectedMaintenancePlanning(rowData);
  //   setEditDia(true);
  // };

  const actionBodyTemplate = (rowData: any) => {
    const items: MenuItem[] = [
      {
        label: t("Edit"),
        command: () => {
          setSelectedMaintenancePlanning(rowData);
          setEditDia(true);
        },
      },

      {
        label: t("Cancel"),
        command: () => {
          handleCancel(rowData);
        },
        disabled:
          rowData?.StatusConnection?.edges?.[0]?.node?.code === "CANCELED" ||
          rowData?.StatusConnection?.edges?.[0]?.node?.code === "COMPLETED",
      },
      {
        label: t("Duplicate"),
        command: () => {},
        disabled: true,
      },
      {
        label: t("Summary"),
        command: () => {
          setSelectedMaintenancePlanning(rowData);
          handleDetail();
        },
      },
      {
        label: t("Documents"),
        command: () => {
          handleDocuments();
        },
      },
    ];

    return (
      <div className="maintenance-detail-actions">
        <SignumTableOverlayPanel
          op={op}
          rowData={rowData}
          onClick={(e: any) => {
            setSelectedMaintenancePlanning(rowData);
          }}
          menuItems={items}
        />
      </div>
    );
  };

  const mockData = {
    maintenanceMainNodes: [
      {
        MaintenanceMain: [
          {
            id: "514",
            totalEstimatedTimeValue: 2,
            totalEstimatedTimeUnit: "Days",
            name: "refrefre", //
            estimatedTimeType: "Minutes",
            estimatedTime: "4",
            description: "gregtgrt", //
            labels: ["MaintenanceMain"],
            maintenancePeriodUnit: "Minutes",
            maintenancePeriodValue: "4",
            WorkSpaceMaintenanceMains: [
              {
                id: "514",
                previews: {
                  taskStartDate: "2023-08-23T11:33:20.627Z",
                },
              },
            ],
          },
        ],
      },
    ],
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

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

  // <--- ScopeType Component olanın DataTable'ını dolduran spaceName Template'i --->
  const componentSpaceNameTemplate = (rowData: any) => {
    const spaceName = rowData?.spaceName;
    const spaceNameValue = spaceName ? spaceName : "-";
    return <span>{spaceNameValue}</span>;
  };
  // <--- --->

  // ------------------------------------Cancel Maintenance Plan
  const confirmAccept = () => {
    cancelMaintenancePlansMutation({
      variables: {
        maintenanceMainIds: selectedMaintenancePlanning?.id,
      },
    })
      .then((res: any) => {
        setShowConfirm(false);
        getMaintenancePlanningRefetch();
        if (res?.error) {
          throw res.error;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Success"),
          detail: t("Maintenance Plan Canceled"),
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

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };
  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return getMaintenancePlanningLoading === true ? "Loading..." : counts;
  };

  const onFilterApplyClick = (e: any) => {
    const value = e.constraints?.constraints?.[0]?.value;
    let searchType = e.constraints?.constraints?.[0]?.matchMode?.toUpperCase?.() ?? "MATCHES";
    if (searchType === "STARTSWITH") searchType = "STARTS_WITH";
    if (searchType === "ENDSWITH") searchType = "ENDS_WITH";
    if (searchType === "CONTAINS") searchType = "MATCHES";
    setselectSearchType(searchType);
    setColumnSearchKey(value ?? "");
    refColumnSearchField.current = e.field + "_" + searchType;
    getMaintenancePlanningRefetch();
  };

  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }

    setSearchKey("");
    setColumnSearchKey("");
    setSearchFilters(initialSearchFilters);

    setLazyParams({
      first: 0,
      rows: 10,
      page: 0,
      sortField: "createdAt",
      sortOrder: 1,
      filters: {},
      orderByColumn: ["name"],
    });

    getMaintenancePlanningRefetch();
  };

  return (
    <>
      <SignumConfirmDialog
        message={t("Are you sure you want to cancel this maintenance plan?")}
        header={t("Confirm")}
        showConfirm={showConfirm}
        setShowConfirm={setShowConfirm}
        confirmAccept={confirmAccept}
      />
      <div className="col-12 maintenance-planning-table">
        <SignumToolbar
          addLoading={addLoading}
          addTitle={t("Add Maintenance Planning")}
          fieldString={t("Maintenance Planning")}
          // handleImport={() => setImportDia(true)}
          // handleExport={() => setExportDia(true)}
          handleAdd={() => setAddDia(true)}
        />
        <div className="col-12 pl-0 mb-2">
          <MaintenancePlanningSearchPanel
            filters={searchFilters}
            setFilters={setSearchFilters}
            onApply={() => {
              setLazyParams((prev) => ({ ...prev, first: 0, page: 0 }));
              getMaintenancePlanningRefetch();
            }}
            onClear={handleReset}
            responsibleOptions={responsibleFilterOptions}
          />
        </div>
        <div className="card">
          <SignumDataTable
            title={t("Maintenance Plan")}
            value={finalMappedPlans || []}
            tableHeader={t("Maintenance Plan List")}
            emptyMessage={t("Maintenance Plan Not Found")}
            paginator={true}
            rows={lazyParams.rows}
            loading={getMaintenancePlanningLoading}
            onPage={onPage}
            onSort={onSort}
            first={lazyParams.first}
            totalRecords={getMaintenancePlanningData?.maintenanceMainNodes[0]?.MaintenanceMainAggregate?.count} // Backend!den gelecek
            sortField={lazyParams.sortField}
            sortOrder={lazyParams.sortOrder}
            onSelectionChange={(e: any) => setSelectedMaintenancePlanning(e?.value)}
            currentPageReportTemplate={countTemplate()}
            // onColumnToggle={onColumnToggle}
            // selectedColumns={selectedColumns}
            // handleColumnSelect={() => setColumnShowDia(true)}
            ref={dtRef}
            filterMatchModeOptions={matchModes}
            onFilterApplyClick={onFilterApplyClick}
            onFilterClear={handleReset}
            handleReset={handleReset}
            sortable={true}
            isMoreColumnShow={false}
            isSelectionBoxPassive={true}
            isActionBodyTemplatePassive={true}
          >
            {SignumColumn("name", t("Maintenance Name"), "name", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              sortable: true,
              body: renderCell,
            })}
            {SignumColumn("type", t("Type"), "type", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              body: maintenanceTypeTemplate,
              isFilter: false,
            })}
            {/* {SignumColumn("priority", t("Priority"), "priority", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              body: priorityTemplate,
              isFilter: false,
            })} */}
            {SignumColumn("scopeType", t("Scope Type"), "scopeType", {
              filterMatchModeOptions: matchModes,
              onFilterApplyClick,
              onFilterClear: handleReset,
              body: pmScopeTemplate,
              isFilter: false,
            })}
            {SignumColumn("startDate", t("Start Date"), "startDate", {
              filterMatchModeOptions: matchModes,
              sortable: true,
              body: startDateTemplate,
              isFilter: false,
            })}
            {SignumColumn("endDate", t("End Date"), "endDate", {
              filterMatchModeOptions: matchModes,
              sortable: true,
              body: endDateTemplate,
              isFilter: false,
            })}
            {SignumColumn("responsible", t("Responsible"), "responsible", {
              filterMatchModeOptions: matchModes,
              body: responsibleTemplate,
              isFilter: false,
            })}
            {SignumColumn("workflow", t("Work Flow"), "workflow", {
              filterMatchModeOptions: matchModes,
              body: workflowTemplate,
              isFilter: false,
            })}
            {SignumColumn("status", t("Status"), "status", {
              filterMatchModeOptions: matchModes,
              body: statusTemplate,
              isFilter: false,
            })}
            {SignumColumn("status", t(""), "status", {
              filterMatchModeOptions: matchModes,
              body: actionBodyTemplate,
              isFilter: false,
            })}
            {/* {columnComponents} */}
          </SignumDataTable>
        </div>

        {addDia || editDia ? (
          <MaintenancePlanningForm
            addDia={addDia}
            setAddDia={setAddDia}
            editDia={editDia}
            setEditDia={setEditDia}
            setSubmitted={setSubmitted}
            submitted={submitted}
            shouldRefetch={shouldRefetch}
            setShouldRefetch={setShouldRefetch}
            selectedMaintenancePlanning={selectedMaintenancePlanning || {}}
            setSelectedMaintenancePlanning={setSelectedMaintenancePlanning}
          />
        ) : null}

        {showPreview ? (
          <Dialog
            id="StructureDetailDialog"
            header={selectedMaintenancePlanning?.name}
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
                <p id="CategoryP">{selectedMaintenancePlanning?.description}</p>
              </div>

              <div className="field">
                <h5 className="block">{t("Maintenance Plan Created Date")}</h5>
                <p id="CategoryP">
                  {moment(
                    mockData?.maintenanceMainNodes[0]?.MaintenanceMain[0]?.WorkSpaceMaintenanceMains[0]?.previews
                      ?.taskStartDate,
                  ).format("DD.MM.YYYY hh:mm")}
                </p>
              </div>
            </div>
          </Dialog>
        ) : null}

        {documentsVisible ? (
          <MaintenanceAndSupportPlanDocumentsDialog
            setDocumentsVisible={setDocumentsVisible}
            documentsVisible={documentsVisible}
            selectedPlanningKey={selectedMaintenancePlanning.WorkSpaceMaintenanceMains?.[0]?.key}
            planType="maintenance"
          />
        ) : null}

        {shareVisible ? (
          <MaintenancePlanShareDialog
            setShareVisible={setShareVisible}
            shareVisible={shareVisible}
            selectedMaintenancePlanning={selectedMaintenancePlanning}
          />
        ) : null}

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
                  header={t("Space Name")}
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
      </div>
    </>
  );
};
