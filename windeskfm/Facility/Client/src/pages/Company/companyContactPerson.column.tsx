import { IColumn } from "@/interfaces/signumTable";

export const columns: IColumn[] = [
  {
    field: "firstName",
    header: "First Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        companyContactPersonWhere2: {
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
        companyContactPersonWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "jobTitle",
    header: "Job Title",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        companyContactPersonWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "email",
    header: "Email",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        companyContactPersonWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "phone",
    header: "Phone",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        companyContactPersonWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfUsersAggregateWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
];
