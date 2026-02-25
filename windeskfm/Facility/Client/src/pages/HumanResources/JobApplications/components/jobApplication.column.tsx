import React from "react";
import { IColumn } from "@/interfaces/signumTable";
import { JobApplicationTableData } from "../types";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import {
  useGetApplicationStageHistoryQuery,
  useGetApplicationStagesQuery,
} from "@/graphql/queries/employee/jobApplicationFlow.queries.hooks";
import { StageStatus } from "@/graphql/types/employee.types.d";
import { useTranslation } from "react-i18next";

function ApplicationStageCell({ applicationId }: { applicationId: string }) {
  const { t } = useTranslation();
  const { data, loading } = useGetApplicationStagesQuery({
    variables: { applicationId },
    fetchPolicy: "cache-first",
  });

  if (loading) return <span>-</span>;

  const stages = data?.getApplicationStages ?? [];
  if (!stages.length) return <span>-</span>;

  // Prefer first non-completed stage; fallback to last stage name
  const activeStage = stages.find((s) => s && s.status !== StageStatus.Completed) ?? stages[stages.length - 1];
  return <span>{activeStage?.name ? t(activeStage.name) : "-"}</span>;
}

// removed legacy columns export in favor of mode-aware columns below

function RejectedStageCell({ applicationId }: { applicationId: string }) {
  const { t } = useTranslation();
  const { data, loading } = useGetApplicationStageHistoryQuery({
    variables: { applicationId },
    fetchPolicy: "cache-first",
  });

  if (loading) return <span>-</span>;

  const stages = data?.getApplicationStageHistory ?? [];
  // Find first rejected stage; fall back to last known stage
  const rejected = stages.find((s) => s?.status === StageStatus.Skipped);
  const display = rejected?.name ?? stages[stages.length - 1]?.name ?? "-";
  return <span>{display ? t(display) : "-"}</span>;
}

export const columns = (
  t: (key: string) => string,
  mode: "default" | "rejected" = "default",
  stageFilterOptions?: { label: string; value: string }[],
): IColumn[] => [
  {
    field: "applicationNumber",
    header: t("Application Number"),
    sortable: true,
    style: { minWidth: "120px" },
  },
  {
    field: "applicantName",
    header: t("Applicant Name"),
    sortable: true,
    style: { minWidth: "180px" },
  },
  {
    field: "applicant.email",
    header: t("Email"),
    sortable: true,
    style: { minWidth: "200px" },
    template: (rowData: JobApplicationTableData) => <span>{rowData.applicant.email}</span>,
  },
  {
    field: "applicant.phone",
    header: t("Phone"),
    sortable: true,
    style: { minWidth: "120px" },
    template: (rowData: JobApplicationTableData) => <span>{rowData.applicant.phone}</span>,
  },
  {
    field: "stage",
    header: mode === "rejected" ? t("Rejected Stage") : t("Stage"),
    sortable: false,
    filter: mode === "default", // enable filtering only on default list
    filterType: "multiple",
    filterOptions: stageFilterOptions,
    generalFilter: false,
    onFilter: (searchValue: any, _field: string, _searchType: string) => {
      const values = Array.isArray(searchValue) ? searchValue : searchValue ? [searchValue] : [];
      if (values.length === 0) return {};
      return {
        where: {
          currentStageName_IN: values,
        },
      };
    },
    style: { minWidth: "180px" },
    template: (rowData: JobApplicationTableData) =>
      mode === "rejected" ? (
        <RejectedStageCell applicationId={rowData.uid} />
      ) : (
        <ApplicationStageCell applicationId={rowData.uid} />
      ),
  },
  {
    field: "createdAt",
    header: t("Created Date"),
    sortable: true,
    style: { minWidth: "120px" },
    template: (rowData: JobApplicationTableData) => {
      try {
        return format(new Date(rowData.createdAt), "dd.MM.yyyy", { locale: tr });
      } catch {
        return "-";
      }
    },
  },
];
