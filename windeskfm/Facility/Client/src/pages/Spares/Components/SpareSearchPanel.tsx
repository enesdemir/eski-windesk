import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Panel } from "primereact/panel";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import AssetClassificationsService from "@/services/assetclassifications";
import { Node } from "@/interfaces/node";

export interface SpareSearchFilters {
  name: string;
  type: string;
  sapCode: string;
  category: string;
}

interface Props {
  filters: SpareSearchFilters;
  setFilters: Dispatch<SetStateAction<SpareSearchFilters>>;
  onApply: () => void;
  onClear: () => void;
}

export function SpareSearchPanel({ filters, setFilters, onApply, onClear }: Props) {
  const { t } = useTranslation(["common"]);
  const [categoryOptions, setCategoryOptions] = useState<Node[]>([]);
  const [categoryLoading, setCategoryLoading] = useState(false);

  useEffect(() => {
    setCategoryLoading(true);
    AssetClassificationsService.findAllActiveByLabel({ label: "SpareType" })
      .then((res) => {
        const temp = res.data.root.children[0].children.map((child: Node) => ({
          key: child.key,
          code: child.code,
          name: child.name,
        }));
        setCategoryOptions(temp);
      })
      .finally(() => {
        setCategoryLoading(false);
      });
  }, []);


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
            {t("Type")}
          </h5>
          <InputText
            value={filters.type}
            onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value }))}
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
            options={categoryOptions.sort((a, b) => (a.name > b.name ? 1 : -1))}
            optionLabel="name"
            optionValue="code"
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
