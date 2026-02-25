import { IColumn } from "@/interfaces/signumTable";
import { useTranslation } from "react-i18next";

const typeNameMap = {
  electricity: "Elektrik",
  water: "Su",
  natural_gas: "Doğalgaz",
  telecommunication: "Telekom",
  other: "Diğer",
};

export const columns: IColumn[] = [
  {
    field: "type",
    header: "Type",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    template: (rowData: any) => {
      const code: keyof typeof typeNameMap = rowData.type as keyof typeof typeNameMap;
      return typeNameMap[code] || code;
    },
  },
  {
    field: "institution",
    header: "Institution",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "subscriptionOwner",
    header: "Subscription Owner",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "building",
    header: "Building",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "description",
    header: "Description",
    sortable: false,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "operationNumber",
    header: "Operation Number",
    sortable: false,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "customerNumber",
    header: "Customer Number",
    sortable: false,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "contractNumber",
    header: "Contract Number",
    sortable: false,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "meterNumber",
    header: "Meter Number",
    sortable: false,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
  {
    field: "subscriptionStartDate",
    header: "Start Date",
    sortable: true,
    filter: false,
  },
  {
    field: "subscriptionEndDate",
    header: "End Date",
    sortable: true,
    filter: false,
  },
  {
    field: "status",
    header: "Status",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
  },
];
