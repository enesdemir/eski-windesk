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
        parentOfMobileNotificationTemplateWhere2: {
          isDeleted: false,
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfMobileNotificationTemplateConnectionWhere2: {
          node: {
            isDeleted: false,
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "title",
    header: "Title",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfMobileNotificationTemplateWhere2: {
          isDeleted: false,
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfMobileNotificationTemplateConnectionWhere2: {
          node: {
            isDeleted: false,
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "description",
    header: "Description",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfMobileNotificationTemplateWhere2: {
          isDeleted: false,
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfMobileNotificationTemplateConnectionWhere2: {
          node: {
            isDeleted: false,
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
];
