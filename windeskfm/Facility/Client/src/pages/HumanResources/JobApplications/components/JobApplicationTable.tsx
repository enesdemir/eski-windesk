import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SignumToolbar } from "@/components/SignumComponents";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import { JobApplicationTableData } from "../types";
import { columns } from "./jobApplication.column";
import {
  useGetStageFlowsQuery,
  useGetStageFlowStagesLazyQuery,
} from "@/graphql/queries/employee/jobApplicationFlow.queries.hooks";
import { confirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";
// removed standalone dropdown; using column filter instead
import { useRef } from "react";
import { useApplicationsQuery } from "@/graphql/queries/employee/jobApplication.queries.general.hooks";
import { UPDATE_JOB_APPLICATION } from "@/graphql/mutations/employee/jobApplication.mutation.general";
import { useDeleteApplicationMutation } from "@/graphql/mutations/employee/jobApplication.mutation.hooks";
import { useMutation } from "@apollo/client";
import { ApplicationsQuery, SortDirection, Priority, ApplicationStatus } from "@/graphql/types/employee.generalTypes.d";

interface JobApplicationTableProps {
  onAddClick: () => void;
  onRefetchChange?: (refetch: () => void) => void;
  onEdit?: (data: JobApplicationTableData) => void;
  statusFilter?: ApplicationStatus | ApplicationStatus[];
  columnsMode?: "default" | "rejected";
}

export const JobApplicationTable = ({
  onAddClick,
  onRefetchChange,
  onEdit,
  statusFilter,
  columnsMode = "default",
}: JobApplicationTableProps) => {
  const { t } = useTranslation(["common"]);
  const toast = useRef<Toast>(null);
  // removed standalone stage dropdown; stage filtering is handled in-column
  const { data: flowsData } = useGetStageFlowsQuery();
  const [fetchStages, { data: stagesData }] = useGetStageFlowStagesLazyQuery();
  const stageOptions = React.useMemo(() => {
    const stages = (stagesData?.getStageFlowStages as any[]) || [];
    return stages.filter((s) => s?.name).map((s) => ({ label: t(s.name), value: s.name }));
  }, [stagesData, t]);

  // GraphQL mutations
  const [updateApplicationStatus, { loading: updatingStatus }] = useMutation(UPDATE_JOB_APPLICATION);
  const [deleteApplicationMutation, { loading: deletingApplication }] = useDeleteApplicationMutation();

  const { lazyParams, setLazyParams } = useLazyParams({
    sortFieldParams: "createdAt",
    sortTypeParams: "DESC",
  });

  // GraphQL query for applications
  const {
    data: applicationsData,
    loading: applicationsLoading,
    error: applicationsError,
    refetch: applicationsRefetch,
  } = useApplicationsQuery({
    variables: {
      where: {
        isDeleted: false,
        ...(Array.isArray(statusFilter) ? { status_IN: statusFilter } : statusFilter ? { status: statusFilter } : {}),
      },
      options: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        sort: [
          lazyParams.sortField
            ? {
                [lazyParams.sortField]: lazyParams.sortOrder === 1 ? SortDirection.Desc : SortDirection.Asc,
              }
            : { createdAt: SortDirection.Desc },
        ],
      },
      documentsWhere2: {
        isDeleted: false,
        uid_NOT: null,
      },
    } as any,
  });

  // Type'ı GraphQL'den gelen data'ya göre güncelleyelim
  type ApplicationData = ApplicationsQuery["applications"][0];

  const formatTableData = (rawData: ApplicationData[]): JobApplicationTableData[] => {
    return rawData.map((item) => ({
      ...item,
      priority: item.priority || "NORMAL", // null kontrolü ekleyelim
      applicantName: `${item.applicant.firstName} ${item.applicant.lastName}`,
      ageAtApplication: item.applicant.birthDate
        ? new Date().getFullYear() - new Date(item.applicant.birthDate).getFullYear()
        : undefined,
      daysSinceSubmission: item.submittedAt
        ? Math.floor((new Date().getTime() - new Date(item.submittedAt).getTime()) / (1000 * 3600 * 24))
        : undefined,
    })) as any;
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: true,
      handleEdit: handleEdit,
      handleDelete: handleDelete,
    },
    isGeneralSearch: true,
  };

  function handleStatusChange(applicationId: string, newStatus: string) {
    confirmDialog({
      message: t("Are you sure you want to change the application status?"),
      header: t("Confirm Status Change"),
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
        try {
          await updateApplicationStatus({
            variables: {
              where: { uid: applicationId },
              update: { status: newStatus },
            },
          });

          toast.current?.show({
            severity: "success",
            summary: t("Success"),
            detail: t("Application status updated successfully"),
          });

          // Refetch table data
          if (tableContext?.refetch) {
            tableContext.refetch();
          }
        } catch (error) {
          console.error("Error updating status:", error);
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("Failed to update application status"),
          });
        }
      },
    });
  }

  function handleEdit(application: JobApplicationTableData) {
    if (onEdit) {
      onEdit(application);
    }
  }

  function handleDelete(applicationOrId: string | JobApplicationTableData) {
    // SignumTable can pass either the full object or just the ID
    const applicationId =
      typeof applicationOrId === "string" ? applicationOrId : (applicationOrId as JobApplicationTableData)?.uid;

    console.log("Deleting application:", { applicationOrId, applicationId });

    if (!applicationId) {
      toast.current?.show({
        severity: "error",
        summary: t("Error"),
        detail: t("Invalid application ID"),
      });
      return;
    }

    confirmDialog({
      message: t("Are you sure you want to delete this application?"),
      header: t("Confirm Delete"),
      icon: "pi pi-exclamation-triangle",
      accept: async () => {
        try {
          console.log("Sending delete mutation for application:", applicationId);

          const result = await deleteApplicationMutation({
            variables: {
              applicationId: applicationId,
            },
          });

          console.log("Delete mutation result:", result);

          toast.current?.show({
            severity: "success",
            summary: t("Success"),
            detail: t("Application deleted successfully"),
          });

          // Refetch table data
          if (tableContext?.refetch) {
            tableContext.refetch();
          }
        } catch (error) {
          console.error("Error deleting application:", error);
          toast.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: t("Failed to delete application"),
          });
        }
      },
    });
  }

  const tableContext = useTable({
    columns: columns(t, columnsMode, stageOptions),
    dataMapper: (data: any) => ({
      data: formatTableData(data?.applications || []),
      totalCount: data?.applications?.length || 0,
    }),
    query: (context: any) => ({
      data: applicationsData,
      loading: applicationsLoading,
      error: applicationsError,
      refetch: applicationsRefetch,
    }),
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          ...(Array.isArray(statusFilter) ? { status_IN: statusFilter } : statusFilter ? { status: statusFilter } : {}),
        },
        options: {
          limit: lazyParams.rows,
          offset: lazyParams.first,
        },
      },
    },
    onOptions: (params: ILazyParams) => {
      return {
        options: {
          limit: params.rows,
          offset: params.first,
          sort: [
            params.sortField !== null
              ? {
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Desc : SortDirection.Asc,
                }
              : {},
          ],
        },
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      if (!searchValue) return {};

      return {
        where: {
          AND: [
            { isDeleted: false },
            ...(Array.isArray(statusFilter)
              ? [{ status_IN: statusFilter }]
              : statusFilter
                ? [{ status: statusFilter }]
                : []),
            {
              OR: searchField.map((field) => ({
                [field]: {
                  CONTAINS: searchValue,
                  MODE: "insensitive",
                },
              })),
            },
          ],
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  // Parent'a refetch fonksiyonunu gönder
  useEffect(() => {
    if (onRefetchChange && tableContext?.refetch) {
      onRefetchChange(tableContext.refetch);
    }
  }, [onRefetchChange, tableContext?.refetch]);

  // Load default flow's stages to build dynamic filter options
  useEffect(() => {
    const flows = (flowsData?.getStageFlows as any[]) || [];
    if (flows.length === 1) {
      fetchStages({ variables: { stageFlowId: flows[0].uid } });
    }
  }, [flowsData, fetchStages]);

  return (
    <>
      <Toast ref={toast} />
      <SignumToolbar handleAdd={onAddClick} />
      <div className="grid crud-demo">
        <div className="col-12">
          <SignumTable registerTable={tableContext} />
        </div>
      </div>
    </>
  );
};
