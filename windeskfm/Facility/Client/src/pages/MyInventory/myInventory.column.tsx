import { IColumn } from "@/interfaces/signumTable";

export const columns: IColumn[] = [
  {
    field: "name",
    header: "Name",
    sortable: false,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        storedInMaterialsWhere2: {
          Resource: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          Spare: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        },
      };
    },
  },
  {
    field: "amount",
    header: "Amount",
    sortable: false,
    filter: false,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "measurementUnit",
    header: "Measurement Unit",
    sortable: false,
    filter: false,
    filterType: "date",
    generalFilter: false,
  },
  {
    field: "__typename",
    header: "Type",
    sortable: false,
    filter: false,
    filterType: "date",
    generalFilter: false,
  },
];
