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
        requestTypeByConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          }
        },
      };
    },
  },
  {
    field: "code",
    header: "Code",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        requestTypeByConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          }
        },
      };
    },
  }
];
