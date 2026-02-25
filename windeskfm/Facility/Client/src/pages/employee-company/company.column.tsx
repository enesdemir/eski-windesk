import { IColumn } from "@/interfaces/signumTable";

export const companyColumns: IColumn[] = [
  {
    field: "name",
    header: "Company Name",
    sortable: true,
    filter: true,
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
    field: "logo",
    header: "Logo",
    sortable: false,
    filter: false,
    filterType: "text",
    generalFilter: false,
    template: (rowData: any) => {
      if (rowData?.Logo && rowData.Logo.url) {
        return (
          <img
            src={rowData.Logo.url}
            alt={rowData.name || "Company Logo"}
            style={{
              width: "50px",
              height: "50px",
              objectFit: "cover",
              borderRadius: "4px",
            }}
          />
        );
      }
      return (
        <div
          style={{
            width: "50px",
            height: "50px",
            backgroundColor: "#f0f0f0",
            borderRadius: "4px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "12px",
            color: "#666",
          }}
        >
          No Logo
        </div>
      );
    },
  },
  {
    field: "uid",
    header: "Company ID",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: false,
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