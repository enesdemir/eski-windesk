import { IColumn } from "@/interfaces/signumTable";
import { Badge } from "primereact/badge";

/**
 * Factory for ID card table columns with i18n support.
 *
 * @param t - i18next translation function from `useTranslation(["common"])`
 */
const formatDateTime = (value: string | Date) => {
  if (!value) return "-";
  const date = new Date(value);
  if (isNaN(date.getTime())) return value;

  const pad = (n: number) => n.toString().padStart(2, "0");

  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();

  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());

  return `${day}-${month}-${year}, ${hours}:${minutes}:${seconds}`;
};

export const getIdCardColumns = (t: (key: string) => string): IColumn[] => [
  {
    field: "cardNumber",
    header: t("Card Number"),
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "usingOfEmployee_firstName",
    header: t("First Name"),
    sortable: false,
    filter: false,
    generalFilter: true,
  },
  {
    field: "usingOfEmployee_lastName",
    header: t("Last Name"),
    sortable: false,
    filter: false,
    generalFilter: true,
  },
  {
    field: "employeePid",
    header: t("Employee PID"),
    sortable: false,
    filter: false,
    generalFilter: false,
  },
  {
    field: "companyName",
    header: t("Company Name"),
    sortable: false,
    filter: false,
    generalFilter: false,
  },
  {
    field: "jobTitle",
    header: t("Job Title"),
    sortable: false,
    filter: false,
    generalFilter: false,
  },
  {
    field: "description",
    header: t("Description"),
    sortable: false,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "isActive",
    header: t("Active"),
    sortable: true,
    filter: false,
    generalFilter: false,
    template: (rowsData: any) => {
      const isActive = !!rowsData.isActive;
      return (
        <span>
          <Badge
            severity={isActive ? "success" : "danger"}
            value={isActive ? t("Active") : t("Inactive")}
          />
        </span>
      );
    },
  },
  {
    field: "deactivationReason",
    header: t("Deactivation Reason"),
    sortable: false,
    filter: false,
    generalFilter: true,
    filterType: "text",
    template: (rowsData: any) => {
      return rowsData.deactivationReason || "-";
    },
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "createdAt",
    header: t("Created At"),
    sortable: true,
    filter: false,
    generalFilter: false,
    template: (rowsData: any) => {
      return formatDateTime(rowsData.createdAt);
    },
  },
];

