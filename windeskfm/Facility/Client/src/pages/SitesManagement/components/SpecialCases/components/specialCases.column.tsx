import { IColumn } from "@/interfaces/signumTable";

// id: "1000",
// name: "Malik 1",
// category: "Malik",
// specialStatus: "INCLUDE",

export const columns: IColumn[] = [
  {
    field: "category",
    header: "Malik / Sakin",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "name",
    header: "Name - Surname",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },

  {
    field: "specialStatus",
    header: "specialStatus",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },

];
