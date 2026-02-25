import React from "react";
import { MultiSelect } from "primereact/multiselect";
import { Checkbox, CheckboxChangeEvent } from "primereact/checkbox";
import { useTranslation } from "react-i18next";
import type { HelpDeskColumnOption } from "../hooks/useHelpDeskTableColumns";

export interface HelpDeskColumnSelectorProps {
  /** All available columns (options) */
  columns: HelpDeskColumnOption[];
  /** Currently selected columns (value), order preserved */
  value: HelpDeskColumnOption[];
  /** Called when selection changes */
  onChange: (selected: HelpDeskColumnOption[]) => void;
  /** Optional className for the MultiSelect container */
  className?: string;
}

/**
 * Column visibility selector for Help Desk tables.
 * Matches the UX of ReportTableHeader: chip display, Select All / Deselect All in panel header.
 */
export const HelpDeskColumnSelector = React.memo(function HelpDeskColumnSelector({
  columns,
  value,
  onChange,
  className = "w-full sm:w-30rem",
}: HelpDeskColumnSelectorProps) {
  const { t } = useTranslation(["common"]);

  const visibleKeys = new Set(value.map((c) => c.key));
  const allSelected =
    columns.length > 0 &&
    columns.every((c) => visibleKeys.has(c.key));

  const handleChange = (event: { value: HelpDeskColumnOption[] }) => {
    onChange(event.value ?? []);
  };

  const toggleSelectAll = () => {
    if (allSelected) {
      onChange([]);
    } else {
      onChange([...columns]);
    }
  };

  const handleCheckboxChange = (e: CheckboxChangeEvent) => {
    e.originalEvent?.stopPropagation();
    toggleSelectAll();
  };

  const panelHeaderTemplate = () => (
    <div
      className="flex align-items-center gap-2 p-2"
      style={{ cursor: "pointer" }}
      onClick={(e) => {
        e.stopPropagation();
        toggleSelectAll();
      }}
    >
      <Checkbox
        checked={allSelected}
        onChange={handleCheckboxChange}
        onClick={(e) => e.stopPropagation()}
      />
      <span>{allSelected ? t("Deselect All") : t("Select All")}</span>
    </div>
  );

  return (
    <MultiSelect
      value={value}
      options={columns}
      optionLabel="header"
      onChange={handleChange}
      panelHeaderTemplate={panelHeaderTemplate}
      className={className}
      display="chip"
      placeholder={t("Select Columns")}
    />
  );
});
