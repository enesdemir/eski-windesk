import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Panel } from "primereact/panel";
import { useTranslation } from "react-i18next";
import { FilterType } from "@/Enums/Common/common.enum";
import { ILazyParams } from "@/interfaces/signumTable";
import { Dispatch, SetStateAction } from "react";

export interface InOutOperationsSearchFilters {
  operationDateRange: (Date | null)[] | null;
  transactionDateRange: (Date | null)[] | null;
  operationType: string | null;
  name: string;
  type: string | null;
  deliveryReason: string | null;
  documentNo: string;
}

interface Props {
  filters: InOutOperationsSearchFilters;
  setFilters: Dispatch<SetStateAction<InOutOperationsSearchFilters>>;
  setLazyParams: Dispatch<SetStateAction<ILazyParams>>;
}

export function WarehouseInOutOperationsSearchPanel({ filters, setFilters, setLazyParams }: Props) {
  const { t } = useTranslation(["common"]);

  const operationTypeOptions = [
    { label: t("In"), value: "IN" },
    { label: t("Out"), value: "OUT" },
  ];

  const materialTypeOptions = [
    { label: t("Component"), value: "component" },
    { label: t("Spare"), value: "spare" },
    { label: t("resource"), value: "resource" },
  ];

  const reasonOptions = [
    { label: t("Purchase"), value: "purchase" },
    { label: t("Counting Error"), value: "counting_error" },
    { label: t("Return from Assignment"), value: "return_from_assignment" },
    { label: t("Assignment"), value: "assignment" },
    { label: t("Return to Supplier"), value: "return_to_supplier" },
    { label: t("Location Setup"), value: "LocationSetup" },
    { label: t("Scrap"), value: "scrap" },
  ];

  const toLocalDateTimeString = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  };

  const handleApplyFilters = () => {
    setLazyParams((prev: any) => {
      const nextFilters = { ...(prev?.filters || {}) };

      // Operation Date (createdAt) range
      const opFrom = filters.operationDateRange?.[0];
      const opTo = filters.operationDateRange?.[1];

      if (opFrom) {
        const startOfDay = new Date(opFrom);
        startOfDay.setHours(0, 0, 0, 0);
        nextFilters.operationDateFrom = {
          searchField: "createdAt",
          searchValue: toLocalDateTimeString(startOfDay),
          searchType: "GTE",
        };
      } else {
        delete nextFilters.operationDateFrom;
      }

      if (opTo) {
        const endOfDay = new Date(opTo);
        endOfDay.setHours(23, 59, 59, 999);
        nextFilters.operationDateTo = {
          searchField: "createdAt",
          searchValue: toLocalDateTimeString(endOfDay),
          searchType: "LTE",
        };
      } else {
        delete nextFilters.operationDateTo;
      }

      // Transaction Date (operationDate) range
      const txFrom = filters.transactionDateRange?.[0];
      const txTo = filters.transactionDateRange?.[1];

      if (txFrom) {
        const startOfDay = new Date(txFrom);
        startOfDay.setHours(0, 0, 0, 0);
        nextFilters.transactionDateFrom = {
          searchField: "operationDate",
          searchValue: toLocalDateTimeString(startOfDay),
          searchType: "GTE",
        };
      } else {
        delete nextFilters.transactionDateFrom;
      }

      if (txTo) {
        const endOfDay = new Date(txTo);
        endOfDay.setHours(23, 59, 59, 999);
        nextFilters.transactionDateTo = {
          searchField: "operationDate",
          searchValue: toLocalDateTimeString(endOfDay),
          searchType: "LTE",
        };
      } else {
        delete nextFilters.transactionDateTo;
      }

      if (filters.operationType) {
        nextFilters.operationType = {
          searchField: "operationType",
          searchValue: filters.operationType,
          searchType: FilterType.Contains,
        };
      } else {
        delete nextFilters.operationType;
      }

      if (filters.name) {
        nextFilters.name = {
          searchField: "name",
          searchValue: filters.name,
          searchType: FilterType.Contains,
        };
      } else {
        delete nextFilters.name;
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

      if (filters.deliveryReason) {
        nextFilters.deliveryReason = {
          searchField: "deliveryReason",
          searchValue: filters.deliveryReason,
          searchType: FilterType.Contains,
        };
      } else {
        delete nextFilters.deliveryReason;
      }

      if (filters.documentNo) {
        nextFilters.documentNo = {
          searchField: "documentNo",
          searchValue: filters.documentNo,
          searchType: FilterType.Contains,
        };
      } else {
        delete nextFilters.documentNo;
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
      operationDateRange: null,
      transactionDateRange: null,
      operationType: null,
      name: "",
      type: null,
      deliveryReason: null,
      documentNo: "",
    });

    setLazyParams((prev: any) => {
      const newFilters = { ...(prev?.filters || {}) };
      delete newFilters.operationDateFrom;
      delete newFilters.operationDateTo;
      delete newFilters.transactionDateFrom;
      delete newFilters.transactionDateTo;
      delete newFilters.operationType;
      delete newFilters.name;
      delete newFilters.type;
      delete newFilters.deliveryReason;
      delete newFilters.documentNo;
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
            {t("Operation Date")}
          </h5>
          <Calendar
            value={filters.operationDateRange}
            onChange={(e) => setFilters((prev) => ({ ...prev, operationDateRange: e.value as (Date | null)[] | null }))}
            selectionMode="range"
            dateFormat="dd/mm/yy"
            showIcon
            readOnlyInput
            hideOnDateTimeSelect={true}
            style={{ width: "100%" }}
            placeholder={t("Select")}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Transaction Date")}
          </h5>
          <Calendar
            value={filters.transactionDateRange}
            onChange={(e) => setFilters((prev) => ({ ...prev, transactionDateRange: e.value as (Date | null)[] | null }))}
            selectionMode="range"
            dateFormat="dd/mm/yy"
            showIcon
            readOnlyInput
            hideOnDateTimeSelect={true}
            style={{ width: "100%" }}
            placeholder={t("Select")}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Operation Type")}
          </h5>
          <Dropdown
            value={filters.operationType}
            options={operationTypeOptions}
            onChange={(e) => setFilters((prev) => ({ ...prev, operationType: e.value }))}
            style={{ width: "100%" }}
            placeholder={t("Select")}
            showClear
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Material Name")}
          </h5>
          <InputText
            value={filters.name}
            onChange={(e) => setFilters((prev) => ({ ...prev, name: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Material Type")}
          </h5>
          <Dropdown
            value={filters.type}
            options={materialTypeOptions}
            optionLabel="label"
            optionValue="value"
            onChange={(e) => setFilters((prev) => ({ ...prev, type: e.value }))}
            style={{ width: "100%" }}
            placeholder={t("Select")}
            showClear
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Reason")}
          </h5>
          <Dropdown
            value={filters.deliveryReason}
            options={reasonOptions}
            onChange={(e) => setFilters((prev) => ({ ...prev, deliveryReason: e.value }))}
            style={{ width: "100%" }}
            placeholder={t("Select")}
            showClear
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Document Number")}
          </h5>
          <InputText
            value={filters.documentNo}
            onChange={(e) => setFilters((prev) => ({ ...prev, documentNo: e.target.value }))}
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
