import { IColumn } from "@/interfaces/signumTable";

export const columns: IColumn[] = [
  {
    field: "code",
    header: "Code",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        announcementsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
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
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        announcementsConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
];
