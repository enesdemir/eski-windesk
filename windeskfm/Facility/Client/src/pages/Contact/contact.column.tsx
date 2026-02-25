import { IColumn } from "@/interfaces/signumTable";

export const columns: IColumn[] = [
  {
    field: "email",
    header: "E-mail",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "givenName",
    header: "Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "familyName",
    header: "Surname",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "phone",
    header: "Phone",
    sortable: false,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "company",
    header: "Company",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "country",
    header: "Country",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "department",
    header: "Department",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "organizationCode",
    header: "Organization Code",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "postalBox",
    header: "Postal Box",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    moreColumn: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "postalCode",
    header: "Postal Code",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    moreColumn: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "stateRegion",
    header: "State Region",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    moreColumn: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "street",
    header: "Street",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    moreColumn: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "tag",
    header: "Tag",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: false,
    moreColumn: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "town",
    header: "Town",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    moreColumn: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        parentOfContactsWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        parentOfContactsConnectionWhere2: {
          node: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
];
