import moment from "moment-timezone";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputNumber } from "primereact/inputnumber";
import { Panel } from "primereact/panel";
import { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";

export interface CheckListSearchFilters {
  validityDateRange: Date[] | null;
  estimatedTime: number | null;
  checklistType: string | null;
}

/** Formats the selected date as start/end of day in workspace timezone. LocalDateTime is sent without UTC conversion so the backend can compare correctly. */
function toApiDateTime(date: Date, endOfDay: boolean, timezone?: string): string {
  const m = timezone ? moment(date).tz(timezone) : moment(date);
  const range = endOfDay ? m.clone().endOf("day") : m.clone().startOf("day");
  return range.format("YYYY-MM-DDTHH:mm:ss");
}

/** Builds the search part of CheckListWhere (validityStatus range, estimatedTime). Caller merges with base where (isDeleted, checkListTypeConnection_SOME, OR). */
export function buildCheckListSearchWhere(
  searchFilters: CheckListSearchFilters,
  timezone?: string,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (searchFilters.validityDateRange && searchFilters.validityDateRange.length >= 1) {
    const firstDay = toApiDateTime(searchFilters.validityDateRange[0], false, timezone);
    const lastDay =
      searchFilters.validityDateRange.length >= 2
        ? toApiDateTime(searchFilters.validityDateRange[1], true, timezone)
        : toApiDateTime(searchFilters.validityDateRange[0], true, timezone);
    out.validityStatus_GTE = firstDay;
    out.validityStatus_LTE = lastDay;
  }
  if (searchFilters.estimatedTime != null) {
    out.estimatedTime_MATCHES = `(?i).*${String(searchFilters.estimatedTime)}.*`;
  }
  return out;
}

interface Props {
  filters: CheckListSearchFilters;
  setFilters: Dispatch<SetStateAction<CheckListSearchFilters>>;
  onApply: () => void;
  onClear: () => void;
  checklistTypeOptions: Array<{ name: string; value: string }>;
  defaultChecklistType: string | null;
}

export function CheckListSearchPanel({
  filters,
  setFilters,
  onApply,
  onClear,
  checklistTypeOptions,
  defaultChecklistType,
}: Props) {
  const { t } = useTranslation(["common"]);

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
            {t("Validity Date")}
          </h5>
          <Calendar
            value={filters.validityDateRange}
            onChange={(e) => {
              const v = e.value;
              const range: Date[] | null =
                v == null ? null : Array.isArray(v) ? (v as Date[]) : [v as Date];
              setFilters((prev) => ({ ...prev, validityDateRange: range }));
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
            {t("Estimated Time")}
          </h5>
          <InputNumber
            value={filters.estimatedTime}
            onValueChange={(e) =>
              setFilters((prev) => ({ ...prev, estimatedTime: e.value ?? null }))
            }
            placeholder={t("Estimated Time")}
            style={{ width: "100%" }}
            min={0}
            useGrouping={false}
          />
        </div>
        <div className="field col-12 md:col-2">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Checklist Type")}
          </h5>
          <Dropdown
            value={filters.checklistType ?? defaultChecklistType}
            options={checklistTypeOptions}
            optionLabel="name"
            optionValue="value"
            onChange={(e) => setFilters((prev) => ({ ...prev, checklistType: e.value ?? null }))}
            placeholder={t("Select Type")}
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
