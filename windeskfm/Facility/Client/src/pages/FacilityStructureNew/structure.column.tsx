import moment from "moment";
import { IColumn } from "@/interfaces/signumTable";

export const columns: IColumn[] = [
  {
    field: "name",
    header: "Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        spacesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "canRent",
    header: "Can be rented?",
    moreColumn: true
  },
  {
    field: "mergedSpace",
    header: "Is merged space?",
  },
  {
    field: "dividedSpace",
    header: "Is divided space?",
  },
  {
    field: "blocked",
    header: "Blocked",
  },
  {
    field: "status",
    header: "Status",
    moreColumn: true
  },
  {
    field: "grossArea",
    header: "Gross Area",
    sortable: true,
    moreColumn: true
  },
  {
    field: "netArea",
    header: "Net Area",
    sortable: true,
    moreColumn: true
  },
  {
    field: "createdAt",
    header: "Creation Date",
    sortable: true,
    moreColumn: true
  }, 
  {
    field: "updatedOn",
    header: "Updated Date",
    sortable: true,
    moreColumn: true,
  },
  { 
    field: "category",
    header: "Type of Use",
    moreColumn: true,
  }
];
