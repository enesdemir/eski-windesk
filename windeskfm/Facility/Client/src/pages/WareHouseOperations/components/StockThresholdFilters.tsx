import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { Panel } from "primereact/panel";
import { Dispatch, SetStateAction, useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

export interface ThresholdRow {
  id: number;
  uid?: string;
  warehouse?: any;
  materialType?: string;
  material?: any;
  min?: string;
  max?: string;
  critic?: string;
  alarm?: boolean;
}

interface FiltersState {
  alarm: boolean | null;
  warehouseUid: string | null;
  materialType: string | null;
}

interface Props {
  baseData: ThresholdRow[];
  setFilteredData: Dispatch<SetStateAction<ThresholdRow[]>>;
  warehouses: any[];
  materialTypeOptions: { name: string; value: string }[];
  setFirst: Dispatch<SetStateAction<number>>;
  setIsFilterActive?: Dispatch<SetStateAction<boolean>>;
}

const initialFilters: FiltersState = {
  alarm: null,
  warehouseUid: null,
  materialType: null,
};

export function StockThresholdFilters({
  baseData,
  setFilteredData,
  warehouses,
  materialTypeOptions,
  setFirst,
  setIsFilterActive,
}: Props) {
  const { t } = useTranslation(["common"]);
  const [filters, setFilters] = useState<FiltersState>(initialFilters);

  const alarmOptions = useMemo(
    () => [
      { label: t("Open"), value: true },
      { label: t("Closed"), value: false },
    ],
    [t],
  );

  const hasFilters = useMemo(
    () => filters.alarm !== null || !!filters.warehouseUid || !!filters.materialType,
    [filters.alarm, filters.warehouseUid, filters.materialType],
  );

  const filterData = useCallback(
    (source: ThresholdRow[]) => {
      return source.filter((row) => {
        const alarmMatch = filters.alarm === null ? true : !!row.alarm === filters.alarm;
        const warehouseMatch = filters.warehouseUid ? row.warehouse?.uid === filters.warehouseUid : true;
        const materialTypeMatch = filters.materialType ? row.materialType === filters.materialType : true;
        return alarmMatch && warehouseMatch && materialTypeMatch;
      });
    },
    [filters.alarm, filters.materialType, filters.warehouseUid],
  );

  const handleApply = () => {
    setFilteredData(filterData(baseData));
    setFirst(0);
    setIsFilterActive?.(hasFilters);
  };

  const handleClear = () => {
    setFilters(initialFilters);
    setFilteredData(baseData);
    setFirst(0);
    setIsFilterActive?.(false);
  };

  useEffect(() => {
    if (!hasFilters) return;
    setFilteredData(filterData(baseData));
  }, [baseData, filterData, hasFilters, setFilteredData]);

  useEffect(() => {
    setIsFilterActive?.(hasFilters);
  }, [hasFilters, setIsFilterActive]);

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
        <div className="field col-12 md:col-4">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Alarm")}
          </h5>
          <Dropdown
            value={filters.alarm}
            options={alarmOptions}
            onChange={(e) => setFilters((prev) => ({ ...prev, alarm: e.value }))}
            placeholder={t("Select")}
            showClear
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-4">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Warehouse")}
          </h5>
          <Dropdown
            value={filters.warehouseUid}
            options={warehouses}
            optionLabel="name"
            optionValue="uid"
            onChange={(e) => setFilters((prev) => ({ ...prev, warehouseUid: e.value }))}
            placeholder={t("Select")}
            filter
            showClear
            style={{ width: "100%" }}
            emptyMessage={t("No Data Found")}
          />
        </div>
        <div className="field col-12 md:col-4">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Material Type")}
          </h5>
          <Dropdown
            value={filters.materialType}
            options={materialTypeOptions}
            optionLabel="name"
            optionValue="value"
            onChange={(e) => setFilters((prev) => ({ ...prev, materialType: e.value }))}
            placeholder={t("Select")}
            showClear
            style={{ width: "100%" }}
          />
        </div>
      </div>
      <div className="flex justify-content-end gap-2 mt-2">
        <Button type="button" label={t("Clear")} icon="pi pi-times" className="p-button-text" onClick={handleClear} />
        <Button type="button" label={t("Search")} icon="pi pi-search" onClick={handleApply} />
      </div>
    </Panel>
  );
}
