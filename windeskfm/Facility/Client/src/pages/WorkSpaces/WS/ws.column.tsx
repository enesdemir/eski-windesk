import { Button } from "primereact/button";
import { createSearchParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { IColumn } from "@/interfaces/signumTable";
import useSelectWorkSpace from "@/hooks/useSelectWorkSpace";
import { useAppSelector } from "@/app/hook";

const WORKSPACE_CATEGORY_CODES: Record<string, string> = {
  HEALTHCARE_FACILITY: "Healthcare Facility",
  CAMPUS: "Campus",
  WORKPLACE: "WorkPlace",
  RESIDANTAL_SITE: "Residantal Site",
};

const getCategoryFilterOptions = (t: (key: string) => string) => [
  { label: t("Healthcare Facility"), value: "HEALTHCARE_FACILITY" },
  { label: t("Campus"), value: "CAMPUS" },
  { label: t("WorkPlace"), value: "WORKPLACE" },
  { label: t("Residantal Site"), value: "RESIDANTAL_SITE" },
];

export const getColumns = (t: (key: string) => string): IColumn[] => [
  {
    field: "select",
    header: "Select",
    style: { width: "5em" },
    template: (rowsData: any, dataIndex: number) => {
      const navigate = useNavigate();
      const { selectWorkSpace } = useSelectWorkSpace();
      return (
        <>
          <Button
            icon="pi pi-sign-in"
            className="p-button-text p-button-info p-button-lg"
            onClick={() => {
              navigate({
                pathname: `${rowsData.id}`,
                search: createSearchParams({
                  id: rowsData.id,
                  name: rowsData.name,
                  type: "WorkSpace",
                  wsId: rowsData.id,
                  wsKey: rowsData.key,
                }).toString(),
              });
              selectWorkSpace(rowsData.id);
            }}
          />
        </>
      );
    },
  },
  {
    field: "name",
    header: "Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        workSpacesWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        workSpacesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "category",
    header: "Category",
    style: { width: "12em" },
    filter: true,
    filterType: "single",
    filterOptions: getCategoryFilterOptions(t),
    generalFilter: false,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      if (searchValue == null || searchValue === "") return {};
      return {
        workSpacesWhere2: { category_IN: [searchValue] },
        workSpacesConnectionWhere2: { category_IN: [searchValue] },
      };
    },
    template: (rowsData: any) => {
      const { t } = useTranslation(["common"]);
      const categoryCode = rowsData?.category;
      if (!categoryCode) return <span className="text-color-secondary">—</span>;
      const labelKey = WORKSPACE_CATEGORY_CODES[categoryCode];
      const label = labelKey ? t(labelKey) : categoryCode;
      return (
        <span
          className="inline-block px-2 py-1 text-sm font-normal"
          style={{
            backgroundColor: "var(--surface-100)",
            color: "var(--text-color)",
            borderRadius: "4px",
            letterSpacing: "0.01em",
          }}
        >
          {label}
        </span>
      );
    },
  },
  {
    field: "tag",
    header: "Tag",
    style: { width: "14em", minWidth: "12em" },
    template: (rowsData: any) => {
      const tags = rowsData?.tag;
      if (!tags || (Array.isArray(tags) && tags.length === 0)) return <span className="text-color-secondary">—</span>;
      const list = Array.isArray(tags) ? tags : [tags];
      return (
        <span style={{ fontSize: "0.875rem" }}>
          {list.map((item: string, idx: number) => (
            <span key={idx}>
              {item}
              {idx < list.length - 1 && <span className="text-color-secondary">, </span>}
            </span>
          ))}
        </span>
      );
    },
  },
  {
    field: "default",
    header: "Default",
    style: { width: "5em" },
    template: (rowsData: any, dataIndex: number) => {
      const { items: defaultWorkSpace } = useAppSelector((state) => state.defaultWorkSpace);
      return (
        <>
          {rowsData.id === defaultWorkSpace?.id ? (
            <i className="pi pi-thumbs-up-fill" style={{ color: "var(--primary-color)", fontSize: "1.5rem" }}></i>
          ) : (
            <i className="pi pi-thumbs-up" style={{ color: "var(--primary-color)", fontSize: "1.5rem" }}></i>
          )}
        </>
      );
    },
    align: "center",
  },
];
