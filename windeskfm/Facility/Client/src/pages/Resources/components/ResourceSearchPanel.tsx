import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Panel } from "primereact/panel";
import { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";

export interface ResourceSearchFilters {
  name: string;
  sapCode: string;
  category: string;
}

interface Props {
  filters: ResourceSearchFilters;
  setFilters: Dispatch<SetStateAction<ResourceSearchFilters>>;
  onApply: () => void;
  onClear: () => void;
  categoryOptions: Array<{ label: string; value: string }>;
  categoryLoading?: boolean;
}

export function ResourceSearchPanel({
  filters,
  setFilters,
  onApply,
  onClear,
  categoryOptions,
  categoryLoading = false,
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
            <button className={options.togglerClassName} onClick={options.onTogglerClick}>
              <span className={toggleIcon}></span>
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
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Name")}
          </h5>
          <InputText
            value={filters.name}
            onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Sap Code")}
          </h5>
          <InputText
            value={filters.sapCode}
            onChange={(e) => setFilters((prev) => ({ ...prev, sapCode: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Category")}
          </h5>
          <Dropdown
            value={filters.category}
            options={categoryOptions}
            optionLabel="label"
            optionValue="value"
            onChange={(e) => setFilters((prev) => ({ ...prev, category: e.value }))}
            placeholder={t("Select")}
            filter
            style={{ width: "100%" }}
            loading={categoryLoading}
            disabled={categoryLoading}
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
