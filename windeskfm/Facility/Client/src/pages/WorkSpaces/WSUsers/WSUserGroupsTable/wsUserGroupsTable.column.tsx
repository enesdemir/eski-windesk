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
        usingWorkspaceAsUserGroupUserGroupsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        usingWorkspaceAsUserGroupUserGroupsConnectionWhere2: {
          node: { [`${searchField}_${searchType}`]: searchValue },
        },
      };
    },
  },
];
