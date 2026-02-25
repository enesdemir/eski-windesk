import useGetUserEmployeeClassification from "@/hooks/useGetUserEmployeeClassification";
import { IColumn } from "@/interfaces/signumTable";

const employeeStatus = [
  { label: "Test 1", value: "EmplooyeStatu1" },
  { label: "Test 2", value: "EmplooyeStatu2" },
  { label: "Test 3", value: "EmplooyeStatu3" },
];

export const columns: IColumn[] = [
  // {
  //   field: "employeeCategory",
  //   header: "Employee Category",
  //   sortable: false,
  //   filter: false,
  //   filterType: "text",
  //   generalFilter: false,
  //   onFilter: (searchValue: string, searchField: string, searchType: string) => {
  //     return {
  //       where: {
  //         [`${searchField}_${searchType}`]: searchValue,
  //       },
  //       employeesConnectionWhere2: {
  //         [`${searchField}_${searchType}`]: searchValue,
  //       },
  //     };
  //   },
  //   template: (rowsData: any, dataIndex: number) => {
  //     const { t } = useTranslation(["common"]);
  //     const { data, loading } = useGetUserEmployeeClassification(rowsData?.employeeCategoryStr);
  //     if (loading) {
  //       return <span>{t("Loading...")}</span>;
  //     }
  //     return (
  //       <>
  //         <span> {data?.[0]?.name || "-"} </span>
  //       </>
  //     );
  //   },
  // },
  {
    field: "pid",
    header: "Employee PID",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        employeesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "tckn",
    header: "TCKN",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        employeesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },
  {
    field: "firstName",
    header: "First Name",
    sortable: true,
    filter: true,
    filterType: "text",
    generalFilter: true,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        employeesConnectionWhere2: {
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
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        employeesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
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
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        employeesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
    template: (rowData: any) => {
      // Display Company relationship name if exists, otherwise fallback to company string field
      const companyName = rowData?.Company?.name || rowData?.company || "-";
      return <span>{companyName}</span>;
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
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        employeesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },
      };
    },
  },

  {
    field: "status",
    header: "Status",
    sortable: false,
    filter: false,
    filterType: "multiple",
    filterOptions: employeeStatus,
    generalFilter: false,
    onFilter: (searchValue: string, searchField: string, searchType: string) => {
      return {
        where: {
          [`${searchField}_${searchType}`]: searchValue,
        },
        employeesConnectionWhere2: {
          [`${searchField}_${searchType}`]: searchValue,
        },

        // where: {
        //   statuOfEmployeeConnection_SOME : {
        //     node: {
        //       [`code_${searchType}`]: searchValue,
        //     },
        //     edge: {
        //       isDeleted: false,
        //     }
        //   }
        // },
        // employeesConnectionWhere2: {
        //   statuOfEmployeeConnection_SOME : {
        //     node: {
        //       [`${searchField}_${searchType}`]: searchValue,
        //     }
        //   }
        // },
      };
    },
  },

];
