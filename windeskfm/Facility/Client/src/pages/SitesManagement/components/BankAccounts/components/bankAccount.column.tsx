import { IColumn } from "@/interfaces/signumTable";
import { t } from "i18next";

export const columns: IColumn[] = [
  {
    field: "accountName",
    header: "Account Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "bankName",
    header: "Bank Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "accountType",
    header: "Account Type",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "branchName",
    header: "Branch Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "iban",
    header: "IBAN",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "openingDate",
    header: "Opening Date",
    sortable: true,
  },
  {
    field: "closingDate",
    header: "Closing Date",
    sortable: true,
  },
];
