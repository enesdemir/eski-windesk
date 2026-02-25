import moment from "moment-timezone";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Panel } from "primereact/panel";
import { Dispatch, SetStateAction, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../app/hook";
import { useMaintenanceTypesQuery } from "../../../graphql/queries/workorder/maintenanceplan.queries.general.hooks";

export interface MaintenancePlanningSearchFilters {
  type: string | null;
  startDateRange: Date[] | null;
  endDateRange: Date[] | null;
  responsibleReferenceId: string | null;
  workflowName: string;
}

/** Seçilen tarihi workspace timezone'da gün başı/sonu yapıp UTC'ye çevirir; backend UTC bekliyor. */
function toApiDateTime(date: Date, endOfDay: boolean, timezone?: string): string {
  const m = timezone ? moment(date).tz(timezone) : moment(date);
  const range = endOfDay ? m.clone().endOf("day") : m.clone().startOf("day");
  return range.utc().format("YYYY-MM-DDTHH:mm:ss");
}

/** Builds MaintenanceMainWhere from search filters + table's orPart (name/column search). */
export function buildMaintenanceMainWhere2(
  searchFilters: MaintenancePlanningSearchFilters,
  orPart: any[],
  escapeRegExp: (str: string) => string,
  timezone?: string,
): Record<string, any> {
  const andParts: any[] = [];
  if (orPart.length) andParts.push({ OR: orPart });

  if (searchFilters.type) {
    andParts.push({
      MaintenanceType_SOME: {
        name_MATCHES: `(?i).*${escapeRegExp(searchFilters.type)}.*`,
      },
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
      WorkSpaceMaintenanceMains_SOME: {
        workFlows_SOME: {
          name_MATCHES: `(?i).*${escapeRegExp(searchFilters.workflowName.trim())}.*`,
        },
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
  filters: MaintenancePlanningSearchFilters;
  setFilters: Dispatch<SetStateAction<MaintenancePlanningSearchFilters>>;
  onApply: () => void;
  onClear: () => void;
  responsibleOptions: Array<{ label: string; value: string }>;
}

export function MaintenancePlanningSearchPanel({
  filters,
  setFilters,
  onApply,
  onClear,
  responsibleOptions,
}: Props) {
  const { t } = useTranslation(["common"]);
  const language = useAppSelector((state) => state.language.language);

  const { data: maintenanceTypeData } = useMaintenanceTypesQuery({
    variables: {
      where: { isDeleted: false, language },
    },
  });

  const maintenanceTypeOptions = useMemo(
    () => maintenanceTypeData?.maintenanceTypes?.filter((t: any) => t?.name) || [],
    [maintenanceTypeData],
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
            options={maintenanceTypeOptions}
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
      </div>
      <div className="flex justify-content-end gap-2 mt-2">
        <Button type="button" label={t("Clear")} icon="pi pi-times" className="p-button-text" onClick={onClear} />
        <Button type="button" label={t("Search")} icon="pi pi-search" onClick={onApply} />
      </div>
    </Panel>
  );
}
