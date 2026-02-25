import { IColumn } from "@/interfaces/signumTable";

export const columns: IColumn[] = [
  {
    field: "name",
    header: "Group Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "email",
    header: "Group Email",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "issueRequestTypeConnection.edges.0.node.name",
    header: "Request Type Relation",
    sortable: true,
    filter: false,
    generalFilter: false,

  },
  {
    field: "requestTypeCode",
    header: "Request Type Code",
    sortable: false,
    filter: false,
    generalFilter: false,
    moreColumn: true,
    onFilter: (searchValue: string) => {
      if (!searchValue) {
        return {};
      }
      return {
        where: {
          issueRequestTypeConnection_SOME: {
            node: {
              code: searchValue,
            },
          },
        },
        usingWorkspaceAsUserGroupUserGroupsAggregateWhere2: {
          issueRequestTypeConnection_SOME: {
            node: {
              code: searchValue,
            },
          },
        },
      };
    },
  },
  {
    field:"isDefault",
    header: "Default Group",
    sortable: true,
    filter: false,
    generalFilter: false,


  }
];
