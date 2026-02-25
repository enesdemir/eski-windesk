import moment from "moment-timezone";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Panel } from "primereact/panel";
import { Dispatch, SetStateAction, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../app/hook";
import { useSupportTypesQuery } from "../../../graphql/queries/workorder/supportType.queries.general.hooks";

export interface SupportPlanningSearchFilters {
  type: string | null;
  scopeType: string | null;
  startDateRange: Date[] | null;
  endDateRange: Date[] | null;
  responsibleReferenceId: string | null;
  workflowName: string;
  statusCode: string | null;
}

/** Converts the selected date to start/end of day in workspace timezone then to UTC; backend expects UTC. */
function toApiDateTime(date: Date, endOfDay: boolean, timezone?: string): string {
  const m = timezone ? moment(date).tz(timezone) : moment(date);
  const range = endOfDay ? m.clone().endOf("day") : m.clone().startOf("day");
  return range.utc().format("YYYY-MM-DDTHH:mm:ss");
}

/** Builds SupportMainWhere from search filters + optional orPart (name/column search). */
export function buildSupportMainWhere2(
  searchFilters: SupportPlanningSearchFilters,
  orPart: any[],
  escapeRegExp: (str: string) => string,
  timezone?: string,
): Record<string, any> {
  const andParts: any[] = [];
  if (orPart.length) andParts.push({ OR: orPart });

  if (searchFilters.type) {
    andParts.push({
      SupportType_SOME: {
        name_MATCHES: `(?i).*${escapeRegExp(searchFilters.type)}.*`,
      },
    });
  }
  if (searchFilters.scopeType?.trim()) {
    andParts.push({
      scopeType_MATCHES: `(?i).*${escapeRegExp(searchFilters.scopeType.trim())}.*`,
    });
  }
  if (searchFilters.startDateRange && searchFilters.startDateRange.length >= 1) {
    const firstDay = toApiDateTime(searchFilters.startDateRange[0], false, timezone);
    const lastDay =
      searchFilters.startDateRange.length >= 2
        ? toApiDateTime(searchFilters.startDateRange[1], true, timezone)
        : toApiDateTime(searchFilters.startDateRange[0], true, timezone);
    andParts.push({ startDate_GTE: firstDay, startDate_LTE: lastDay });
  }
  if (searchFilters.endDateRange && searchFilters.endDateRange.length >= 1) {
    const firstDay = toApiDateTime(searchFilters.endDateRange[0], false, timezone);
    const lastDay =
      searchFilters.endDateRange.length >= 2
        ? toApiDateTime(searchFilters.endDateRange[1], true, timezone)
        : toApiDateTime(searchFilters.endDateRange[0], true, timezone);
    andParts.push({ endDate_GTE: firstDay, endDate_LTE: lastDay });
  }
  if (searchFilters.responsibleReferenceId) {
    andParts.push({
      responsibleUser_SOME: { referenceId: searchFilters.responsibleReferenceId },
    });
  }
  if (searchFilters.workflowName?.trim()) {
    andParts.push({
      WorkSpaceSupportMains_SOME: {
        workFlows_SOME: {
          name_MATCHES: `(?i).*${escapeRegExp(searchFilters.workflowName.trim())}.*`,
        },
      },
    });
  }
  if (searchFilters.statusCode?.trim()) {
    andParts.push({
      Status_SOME: {
        code_MATCHES: `(?i).*${escapeRegExp(searchFilters.statusCode.trim())}.*`,
      },
    });
  }

  if (andParts.length > 0) {
    return { isDeleted: false, AND: andParts };
  }
  if (orPart.length) {
    return { isDeleted: false, OR: orPart };
  }
  return { isDeleted: false };
}

interface Props {
  filters: SupportPlanningSearchFilters;
  setFilters: Dispatch<SetStateAction<SupportPlanningSearchFilters>>;
  onApply: () => void;
  onClear: () => void;
  responsibleOptions: Array<{ label: string; value: string }>;
  scopeTypeOptions: Array<{ label: string; value: string }>;
  statusOptions: Array<{ label: string; value: string }>;
}

export function SupportPlanningSearchPanel({
  filters,
  setFilters,
  onApply,
  onClear,
  responsibleOptions,
  scopeTypeOptions,
  statusOptions,
}: Props) {
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);

  const { data: supportTypeData } = useSupportTypesQuery({
    variables: {
      where: { language },
    },
  });

  const supportTypeOptions = useMemo(
    () => supportTypeData?.supportTypes?.filter((s: any) => s?.name) || [],
    [supportTypeData],
  );

  return (
    <Panel
      headerTemplate={(options) => {
        const toggleIcon = options.collapsed ? "pi pi-chevron-down" : "pi pi-chevron-up";
        const className = `${options.className} justify-content-start`;
        const titleClassName = `${options.titleClassName} ml-2 text-color`;
        const style = { fontSize: "1rem" };

        return (
          <div className={className}>
            <button className={options.togglerClassName} onClick={options.onTogglerClick} type="button">
              <span className={toggleIcon} />
            </button>
            <span className={titleClassName} style={style}>
              {t("Search Filters")}
            </span>
          </div>
        );
      }}
      toggleable
      collapsed={true}
    >
      <div className="formgrid grid">
        <div className="field col-12 md:col-2">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Type")}
          </h5>
          <Dropdown
            value={filters.type}
            options={supportTypeOptions}
            optionLabel="name"
            optionValue="name"
            onChange={(e) => setFilters((prev) => ({ ...prev, type: e.value ?? null }))}
            placeholder={t("Select Type")}
            showClear
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}
          />
        </div>
        <div className="field col-12 md:col-2">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Scope Type")}
          </h5>
          <Dropdown
            value={filters.scopeType}
            options={scopeTypeOptions}
            optionLabel="label"
            optionValue="value"
            onChange={(e) => setFilters((prev) => ({ ...prev, scopeType: e.value ?? null }))}
            placeholder={t("Select Scope Type")}
            showClear
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}
          />
        </div>
        <div className="field col-12 md:col-2">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Start Date")}
          </h5>
          <Calendar
            value={filters.startDateRange}
            onChange={(e) => {
              const v = e.value;
              const range: Date[] | null =
                v == null ? null : Array.isArray(v) ? (v as Date[]) : [v as Date];
              setFilters((prev) => ({ ...prev, startDateRange: range }));
            }}
            selectionMode="range"
            dateFormat="dd/mm/yy"
            placeholder={t("Select Date Range")}
            showIcon
            readOnlyInput
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-2">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("End Date")}
          </h5>
          <Calendar
            value={filters.endDateRange}
            onChange={(e) => {
              const v = e.value;
              const range: Date[] | null =
                v == null ? null : Array.isArray(v) ? (v as Date[]) : [v as Date];
              setFilters((prev) => ({ ...prev, endDateRange: range }));
            }}
            selectionMode="range"
            dateFormat="dd/mm/yy"
            placeholder={t("Select Date Range")}
            showIcon
            readOnlyInput
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-2">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Responsible")}
          </h5>
          <Dropdown
            value={filters.responsibleReferenceId}
            options={responsibleOptions}
            optionLabel="label"
            optionValue="value"
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                responsibleReferenceId: e.value ?? null,
              }))
            }
            placeholder={t("Select Responsible")}
            showClear
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}
          />
        </div>
        <div className="field col-12 md:col-2">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Work Flow")}
          </h5>
          <InputText
            value={filters.workflowName}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                workflowName: e.target.value,
              }))
            }
            placeholder={t("Work Flow")}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-2">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Status")}
          </h5>
          <Dropdown
            value={filters.statusCode}
            options={statusOptions}
            optionLabel="label"
            optionValue="value"
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                statusCode: e.value ?? null,
              }))
            }
            placeholder={t("Select Status")}
            showClear
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}
          />
        </div>
      </div>
      <div className="flex justify-content-end gap-2 mt-2">
        <Button type="button" label={t("Clear")} icon="pi pi-times" className="p-button-text" onClick={onClear} />
        <Button type="button" label={t("Search")} icon="pi pi-search" onClick={onApply} />
      </div>
    </Panel>
  );
}
