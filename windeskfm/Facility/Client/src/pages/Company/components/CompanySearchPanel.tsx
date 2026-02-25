import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Panel } from "primereact/panel";
import { useTranslation } from "react-i18next";
import { Dispatch, SetStateAction } from "react";

import { FilterType } from "@/Enums/Common/common.enum";
import { ILazyParams } from "@/interfaces/signumTable";

export interface CompanySearchFilters {
  VKN_TCKN: string;
  commercialTitle: string;
  businessAddress: string;
  taxOffice: string;
  mersisNumber: string;
  chamberRegistrationNumber: string;
  tradeRegistryNumber: string;
  companyType: string | null;
  phone: string;
  email: string;
}

interface Props {
  filters: CompanySearchFilters;
  setFilters: Dispatch<SetStateAction<CompanySearchFilters>>;
  setLazyParams: Dispatch<SetStateAction<ILazyParams>>;
}

export function CompanySearchPanel({ filters, setFilters, setLazyParams }: Props) {
  const { t } = useTranslation(["common"]);

  const companyTypeOptions = [
    { label: t("Company"), value: "Company" },
    { label: t("Institution"), value: "Institution" },
    { label: t("Enforcement Office"), value: "Enforcement Office" },
    { label: t("Law Firm"), value: "Law Firm" },
    { label: t("Site Management"), value: "Site Management" },
  ];

  const handleApplyFilters = () => {
    setLazyParams((prev: any) => {
      const nextFilters = { ...(prev?.filters || {}) };

      const setTextFilter = (key: string, field: string, value: string) => {
        if (value && value.trim() !== "") {
          nextFilters[key] = {
            searchField: field,
            searchValue: value.trim(),
            searchType: FilterType.Contains,
          };
        } else {
          delete nextFilters[key];
        }
      };

      setTextFilter("VKN_TCKN", "VKN_TCKN", filters.VKN_TCKN);
      setTextFilter("commercialTitle", "commercialTitle", filters.commercialTitle);
      setTextFilter("businessAddress", "businessAddress", filters.businessAddress);
      setTextFilter("taxOffice", "taxOffice", filters.taxOffice);
      setTextFilter("mersisNumber", "mersisNumber", filters.mersisNumber);
      setTextFilter("chamberRegistrationNumber", "chamberRegistrationNumber", filters.chamberRegistrationNumber);
      setTextFilter("tradeRegistryNumber", "tradeRegistryNumber", filters.tradeRegistryNumber);
      setTextFilter("phone", "phone", filters.phone);
      setTextFilter("email", "email", filters.email);

      if (filters.companyType) {
        nextFilters.companyType = {
          searchField: "companyType",
          searchValue: filters.companyType,
          searchType: FilterType.Contains,
        };
      } else {
        delete nextFilters.companyType;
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
      VKN_TCKN: "",
      commercialTitle: "",
      businessAddress: "",
      taxOffice: "",
      mersisNumber: "",
      chamberRegistrationNumber: "",
      tradeRegistryNumber: "",
      companyType: null,
      phone: "",
      email: "",
    });

    setLazyParams((prev: any) => {
      const newFilters = { ...(prev?.filters || {}) };
      delete newFilters.VKN_TCKN;
      delete newFilters.commercialTitle;
      delete newFilters.businessAddress;
      delete newFilters.taxOffice;
      delete newFilters.mersisNumber;
      delete newFilters.chamberRegistrationNumber;
      delete newFilters.tradeRegistryNumber;
      delete newFilters.companyType;
      delete newFilters.phone;
      delete newFilters.email;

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
            {t("VKN/TCKN")}
          </h5>
          <InputText
            value={filters.VKN_TCKN}
            onChange={(e) => setFilters((prev) => ({ ...prev, VKN_TCKN: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>

        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Commercial Title")}
          </h5>
          <InputText
            value={filters.commercialTitle}
            onChange={(e) => setFilters((prev) => ({ ...prev, commercialTitle: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>

        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Business Address")}
          </h5>
          <InputText
            value={filters.businessAddress}
            onChange={(e) => setFilters((prev) => ({ ...prev, businessAddress: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>

        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Tax Office")}
          </h5>
          <InputText
            value={filters.taxOffice}
            onChange={(e) => setFilters((prev) => ({ ...prev, taxOffice: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>

        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Mersis Number")}
          </h5>
          <InputText
            value={filters.mersisNumber}
            onChange={(e) => setFilters((prev) => ({ ...prev, mersisNumber: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>

        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Chamber Registration Number")}
          </h5>
          <InputText
            value={filters.chamberRegistrationNumber}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, chamberRegistrationNumber: e.target.value }))
            }
            style={{ width: "100%" }}
          />
        </div>

        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Trade Registry Number")}
          </h5>
          <InputText
            value={filters.tradeRegistryNumber}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, tradeRegistryNumber: e.target.value }))
            }
            style={{ width: "100%" }}
          />
        </div>

        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Company Type")}
          </h5>
          <Dropdown
            value={filters.companyType}
            options={companyTypeOptions}
            onChange={(e) => setFilters((prev) => ({ ...prev, companyType: e.value }))}
            style={{ width: "100%" }}
            placeholder={t("Select")}
            showClear
          />
        </div>

        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Phone")}
          </h5>
          <InputText
            value={filters.phone}
            onChange={(e) => setFilters((prev) => ({ ...prev, phone: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>

        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Email")}
          </h5>
          <InputText
            value={filters.email}
            onChange={(e) => setFilters((prev) => ({ ...prev, email: e.target.value }))}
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

