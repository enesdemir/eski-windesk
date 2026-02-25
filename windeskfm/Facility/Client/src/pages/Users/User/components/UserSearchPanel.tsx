import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Panel } from "primereact/panel";
import { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import { FilterType } from "@/Enums/Common/common.enum";
import { ILazyParams } from "@/interfaces/signumTable";

export interface UserSearchFilters {
  username: string;
  firstName: string;
  lastName: string;
  pid: string;
}

interface Props {
  filters: UserSearchFilters;
  setFilters: Dispatch<SetStateAction<UserSearchFilters>>;
  setLazyParams: Dispatch<SetStateAction<ILazyParams>>;
}

export function UserSearchPanel({ filters, setFilters, setLazyParams }: Props) {
  const { t } = useTranslation(["common"]);

  const setTextFilter = (nextFilters: any, field: keyof UserSearchFilters, value: string) => {
    if (value) {
      nextFilters[field] = {
        searchField: field,
        searchValue: value,
        searchType: FilterType.Contains,
      };
    } else {
      delete nextFilters[field];
    }
  };

  const handleApplyFilters = () => {
    setLazyParams((prev: any) => {
      const nextFilters = { ...(prev?.filters || {}) };

      setTextFilter(nextFilters, "username", filters.username);
      setTextFilter(nextFilters, "firstName", filters.firstName);
      setTextFilter(nextFilters, "lastName", filters.lastName);
      setTextFilter(nextFilters, "pid", filters.pid);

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
      username: "",
      firstName: "",
      lastName: "",
      pid: "",
    });

    setLazyParams((prev: any) => {
      const nextFilters = { ...(prev?.filters || {}) };
      delete nextFilters.username;
      delete nextFilters.firstName;
      delete nextFilters.lastName;
      delete nextFilters.pid;

      return {
        ...prev,
        first: 0,
        page: 0,
        filters: nextFilters,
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
            {t("User Name")}
          </h5>
          <InputText
            value={filters.username}
            onChange={(e) => setFilters((prev) => ({ ...prev, username: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("First Name")}
          </h5>
          <InputText
            value={filters.firstName}
            onChange={(e) => setFilters((prev) => ({ ...prev, firstName: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("Last Name")}
          </h5>
          <InputText
            value={filters.lastName}
            onChange={(e) => setFilters((prev) => ({ ...prev, lastName: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
        <div className="field col-12 md:col-3">
          <h5 className="text-sm font-medium line-height-1" style={{ marginBottom: "0.5em" }}>
            {t("PID")}
          </h5>
          <InputText
            value={filters.pid}
            onChange={(e) => setFilters((prev) => ({ ...prev, pid: e.target.value }))}
            style={{ width: "100%" }}
          />
        </div>
      </div>
      <div className="flex justify-content-end gap-2 mt-2">
        <Button type="button" label={t("Clear")} icon="pi pi-times" className="p-button-text" onClick={handleClearFilters} />
        <Button type="button" label={t("Search")} icon="pi pi-search" onClick={handleApplyFilters} />
      </div>
    </Panel>
  );
}
