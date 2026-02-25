import { IColumn } from "@/interfaces/signumTable";
import { Button } from "primereact/button";
import { createSearchParams, useNavigate } from "react-router-dom";

export const columns: IColumn[] = [
  {
    field: "AccountName",
    header: "Account Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        bankAccountWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "AccountNumber",
    header: "Account Number",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        bankAccountWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "BankName",
    header: "Bank Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        bankAccountWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "IBAN",
    header: "IBAN",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        bankAccountWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
];
