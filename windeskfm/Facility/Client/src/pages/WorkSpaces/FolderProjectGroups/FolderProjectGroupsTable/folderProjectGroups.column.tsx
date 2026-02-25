import { IColumn } from "@/interfaces/signumTable";

export const folderColumns: IColumn[] = [
  {
    field: "name",
    header: "Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        usingFolderAsUserGroupUserGroupsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        usingFolderAsUserGroupUserGroupsAggregateWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  }
];

export const projectColumns: IColumn[] = [
  {
    field: "name",
    header: "Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        usingProjectAsUserGroupUserGroupsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        usingProjectAsUserGroupUserGroupsAggregateWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  }
];
