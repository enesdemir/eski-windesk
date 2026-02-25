import { IColumn } from "@/interfaces/signumTable";

export const columns: IColumn[] = [
  {
    field: "username",
    header: "User Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfUsersWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfUsersAggregateWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "firstName",
    header: "First Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfUsersWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfUsersAggregateWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "lastName",
    header: "Last Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfUsersWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfUsersAggregateWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "pid",
    header: "PID",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfUsersWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfUsersAggregateWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
];
