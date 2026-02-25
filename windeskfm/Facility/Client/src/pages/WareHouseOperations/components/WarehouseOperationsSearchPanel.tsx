import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Panel } from "primereact/panel";
import { useTranslation } from "react-i18next";
import { FilterType } from "@/Enums/Common/common.enum";
import { ILazyParams } from "@/interfaces/signumTable";
import { Dispatch, SetStateAction } from "react";

export interface WarehouseSearchFilters {
  name: string;
  code: string;
  type: string | null;
  status: string | null;
  location: string;
  area: string;
  volume: string;
  description: string;
}

interface Props {
  filters: WarehouseSearchFilters;
  setFilters: Dispatch<SetStateAction<WarehouseSearchFilters>>;
  setLazyParams: Dispatch<SetStateAction<ILazyParams>>;
}

export function WarehouseOperationsSearchPanel({ filters, setFilters, setLazyParams }: Props) {
  const { t } = useTranslation(["common"]);

  const warehouseTypeOptions = [
    { label: t("Physical Warehouse"), value: "Physical_Warehouse" },
    { label: t("Virtual Warehouse"), value: "Virtual_Warehouse" },
    { label: t("Vehicle Warehouse"), value: "Vehicle_Warehouse" },
  ];

  const statusOptions = [
    { label: t("Active"), value: "true" },
    { label: t("Passive"), value: "false" },
  ];

  const handleApplyFilters = () => {
    setLazyParams((prev: any) => {
      const nextFilters = { ...(prev?.filters || {}) };

      if (filters.name) {
        nextFilters.name = {
          searchField: "name",
          searchValue: filters.name,
          searchType: FilterType.Contains,
        };
      } else {
        delete nextFilters.name;
      }

      if (filters.code) {
        nextFilters.code = {
          searchField: "code",
          searchValue: filters.code,
          searchType: FilterType.Contains,
        };
      } else {
        delete nextFilters.code;
      }

      if (filters.type) {
        nextFilters.type = {
          searchField: "type",
          searchValue: filters.type,
          searchType: FilterType.Contains,
        };
      } else {
        delete nextFilters.type;
      }

      if (filters.status) {
        nextFilters.status = {
          searchField: "status",
          searchValue: filters.status === "true",
          // searchType kullanılmıyor, eşitlik bazlı filtre
          searchType: "" as any,
        };
      } else {
        delete nextFilters.status;
      }

      if (filters.area) {
        nextFilters.area = {
          searchField: "area",
          searchValue: filters.area,
          searchType: FilterType.GreaterThan,
        };
      } else {
        delete nextFilters.area;
      }

      if (filters.volume) {
        nextFilters.volume = {
          searchField: "volume",
          searchValue: filters.volume,
          searchType: FilterType.GreaterThan,
        };
      } else {
        delete nextFilters.volume;
      }

      if (filters.description) {
        nextFilters.description = {
          searchField: "description",
          searchValue: filters.description,
          searchType: FilterType.Contains,
        };
      } else {
        delete nextFilters.description;
      }

      return {
        ...prev,
        first: 0,
        page: 0,
        filters: nextFilters,
      };
    });
  };

  const handleClearFilters = () => {
    setFilters({
      name: "",
      code: "",
      type: null,
      status: null,
      location: "",
      area: "",
      volume: "",
      description: "",
    });

    setLazyParams((prev: any) => {
      const newFilters = { ...(prev?.filters || {}) };
      delete newFilters.name;
      delete newFilters.code;
      delete newFilters.type;
      delete newFilters.status;
      delete newFilters.area;
      delete newFilters.volume;
      delete newFilters.description;
      return {
        ...prev,
        first: 0,
        page: 0,
        filters: newFilters,
      };
    });
  };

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
            {t("Warehouse Name")}
          </h5>
          <InputText
            value={filters.name}
            onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Warehouse Code")}
          </h5>
          <InputText
            value={filters.code}
            onChange={(e) => setFilters((prev) => ({ ...prev, code: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Warehouse Type")}
          </h5>
          <Dropdown
            value={filters.type}
            options={warehouseTypeOptions}
            onChange={(e) => setFilters((prev) => ({ ...prev, type: e.value }))}
            style={{ width: "100%" }}
            placeholder={t("Select")}
            showClear
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Warehouse Status")}
          </h5>
          <Dropdown
            value={filters.status}
            options={statusOptions}
            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.value }))}
            style={{ width: "100%" }}
            placeholder={t("Select")}
            showClear
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Area (m²)")}
          </h5>
          <InputText
            value={filters.area}
            onChange={(e) => setFilters((prev) => ({ ...prev, area: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Volume (m³)")}
          </h5>
          <InputText
            value={filters.volume}
            onChange={(e) => setFilters((prev) => ({ ...prev, volume: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-6">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Description")}
          </h5>
          <InputText
            value={filters.description}
            onChange={(e) => setFilters((prev) => ({ ...prev, description: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
      </div>
      <div className="flex justify-content-end gap-2 mt-2">
        <Button
          type="button"
          label={t("Clear")}
          icon="pi pi-times"
          className="p-button-text"
          onClick={handleClearFilters}
        />
        <Button type="button" label={t("Search")} icon="pi pi-search" onClick={handleApplyFilters} />
      </div>
    </Panel>
  );
}

