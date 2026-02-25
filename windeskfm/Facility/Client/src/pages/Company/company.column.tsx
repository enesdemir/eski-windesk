import { IColumn } from "@/interfaces/signumTable";
import { Button } from "primereact/button";
import { createSearchParams, useNavigate } from "react-router-dom";

export const columns: IColumn[] = [
  {
    field: "select",
    header: "Select",
    style: { width: "5em" },
    template: (rowsData: any, dataIndex: number) => {
      const navigate = useNavigate();
      console.log("rowsData in company columns", rowsData);
      return (
        <>
          <Button
            icon="pi pi-sign-in"
            className="p-button-text p-button-info p-button-lg"
            onClick={() => {
              navigate({
                pathname: `detail/${rowsData.VKN_TCKN}`,
                search: createSearchParams({
                  uid: rowsData.uid,
                  VKN_TCKN: rowsData.VKN_TCKN,
                }).toString(),
              });
            }}
          />
        </>
      );
    },
  },
  {
    field: "VKN_TCKN",
    header: "VKN/TCKN",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        companiesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "commercialTitle",
    header: "Commercial Title",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        companiesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },

  {
    field: "businessAddress",
    header: "Business Address",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        companiesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "taxOffice",
    header: "Tax Office",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        companiesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "mersisNumber",
    header: "Mersis Number",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        companiesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "chamberRegistrationNumber",
    header: "Chamber Registration Number",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        companiesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "tradeRegistryNumber",
    header: "Trade Registry Number",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        companiesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "companyType",
    header: "Company Type",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        companiesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "phone",
    header: "Phone",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        companiesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "email",
    header: "Email",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        companiesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
];
