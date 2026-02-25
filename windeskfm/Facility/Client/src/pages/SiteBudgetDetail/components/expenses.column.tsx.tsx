import { Button } from "primereact/button";
import { createSearchParams, useNavigate } from "react-router-dom";

import { IColumn } from "@/interfaces/signumTable";
import useSelectWorkSpace from "@/hooks/useSelectWorkSpace";

export const columns: IColumn[] = [
  {
    field: "totalCost",
    header: "Cost",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        budgetsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        budgetsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    header: "Amount",
    field: "amount",
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        budgetsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        budgetsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    header: "Category",
    field: "category",
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        budgetsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        budgetsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    header: "Unit Price",
    field: "unitPrice",
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        budgetsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        budgetsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    header: "Price Increase Rate",
    field: "priceIncreaseRate",
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        budgetsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        budgetsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    header: "Number Of Blocks",
    field: "numberofBlocks",
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        budgetsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        budgetsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    header: "Due Date",
    field: "dueDate",
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        budgetsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        budgetsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    header: "Description",
    field: "description",
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        budgetsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        budgetsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
];
