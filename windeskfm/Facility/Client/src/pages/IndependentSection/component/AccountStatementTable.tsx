import React, { useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { useTranslation } from "react-i18next";
import { WorkspaceDropdown } from "@/pages/SitesManagement/components/WorkspaceDropdown";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { FilterType } from "@/Enums/Common/common.enum";
import { SortDirection } from "@/Enums/Common/common.enum";
import SignumTable from "@/components/SignumTable/SignumTable";
import { useVirtualSpacesQuery } from "@/graphql/queries/site/spacesByWsId.queries.general.hooks";
import { VirtualSpacesQuery } from "@/graphql/types/site.generalTypes";
import { IColumn } from "@/interfaces/signumTable";
import { createSearchParams, useNavigate } from "react-router-dom";
import { Button } from "primereact/button";
import { useLazyParams } from "@/hooks/useLazyParams";

export default function AccountStatementTable() {
  const { t } = useTranslation();
  const [formDia, setFormDia] = React.useState<boolean>(false);
  const [selectedItem, setSelectedItem] = React.useState<any>(null);
  const [selectedWorkspace, setSelectedWorkspace] = React.useState<any>(null);
  const [queryVariables, setQueryVariables] = React.useState<any>({});
  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "name", sortTypeParams: "ASC" });

  const columns: IColumn[] = [
    {
      field: "no",
      header: "#",
      sortable: false,
      filter: false,
      filterType: "integer",
      generalFilter: true,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          announcementsConnectionWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "accrual",
      header: "Accrual",
      sortable: false,
      filter: false,
      filterType: "localDateTime",
      generalFilter: true,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          announcementsConnectionWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "dueDate",
      header: "Due Date",
      sortable: false,
      filter: false,
      filterType: "localDateTime",
      generalFilter: false,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "type",
      header: "Type",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "debt",
      header: "Debt",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "delay",
      header: "Delay",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "paid",
      header: "Paid",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      field: "remaining",
      header: "Remaining",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          where: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
  ];

  const handleEdit = (rowData: VirtualSpacesQuery) => {
    setFormDia(true);
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    isGeneralSearch: true,
    actionColumns: {
      show: false,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
    },
  };

  function financeDataMapper() {
    return {
      data: [
        {
          no: 41,
          accrual: "01/03/2025",
          dueDate: "31/03/2025",
          type: "Aidat",
          debt: "749,00 ₺",
          delay: "0,00 ₺",
          paid: "0,00 ₺",
          remaining: "749,00 ₺",
        },
        {
          no: 40,
          accrual: "01/02/2025",
          dueDate: "28/02/2025",
          type: "Aidat",
          debt: "749,00 ₺",
          delay: "0,00 ₺",
          paid: "0,00 ₺",
          remaining: "749,00 ₺",
        },
        {
          no: 39,
          accrual: "01/01/2025",
          dueDate: "31/01/2025",
          type: "Aidat",
          debt: "749,00 ₺",
          delay: "20,11 ₺",
          paid: "712,55 ₺",
          remaining: "56,56 ₺",
        },
        {
          no: 38,
          accrual: "20/01/2025",
          dueDate: "30/01/2025",
          type: "Isınma",
          debt: "2.804,90 ₺",
          delay: "0,36 ₺",
          paid: "2.805,26 ₺",
          remaining: "0,00 ₺",
        },
        {
          no: 37,
          accrual: "15/01/2025",
          dueDate: "29/01/2025",
          type: "Aidat",
          debt: "749,00 ₺",
          delay: "5,00 ₺",
          paid: "744,00 ₺",
          remaining: "10,00 ₺",
        },
        {
          no: 36,
          accrual: "20/12/2024",
          dueDate: "30/12/2024",
          type: "Isınma",
          debt: "2.555,56 ₺",
          delay: "0,24 ₺",
          paid: "2.555,80 ₺",
          remaining: "0,00 ₺",
        },
        {
          no: 35,
          accrual: "01/12/2024",
          dueDate: "31/12/2024",
          type: "Aidat",
          debt: "749,00 ₺",
          delay: "0,00 ₺",
          paid: "749,00 ₺",
          remaining: "0,00 ₺",
        },
        {
          no: 34,
          accrual: "15/11/2024",
          dueDate: "30/11/2024",
          type: "Aidat",
          debt: "749,00 ₺",
          delay: "10,00 ₺",
          paid: "739,00 ₺",
          remaining: "20,00 ₺",
        },
        {
          no: 33,
          accrual: "01/11/2024",
          dueDate: "15/11/2024",
          type: "Isınma",
          debt: "2.600,00 ₺",
          delay: "0,00 ₺",
          paid: "2.000,00 ₺",
          remaining: "600,00 ₺",
        },
        {
          no: 32,
          accrual: "01/10/2024",
          dueDate: "31/10/2024",
          type: "Aidat",
          debt: "749,00 ₺",
          delay: "0,00 ₺",
          paid: "749,00 ₺",
          remaining: "0,00 ₺",
        },
      ],
      totalCount: 10,
    };
  }

  const tableContext = useTable({
    columns,
    dataMapper: financeDataMapper,
    query: useVirtualSpacesQuery,
    queryContext: {
      variables: {
        ...queryVariables,
      },
    },
    onOptions: (params: ILazyParams) => {
      return {
        options: {
          limit: params.rows,
          offset: params.first,
          sort: [
            params.sortField !== null
              ? {
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Desc : SortDirection.Asc,
                }
              : {},
          ],
        },
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const query = searchField.map((field) => {
        return { [`${field}_${FilterType.Contains}`]: searchValue };
      });

      return {
        where: {
          OR: query,
        },
        announcementsConnectionWhere2: {
          [`${searchField}_${FilterType.Contains}`]: searchValue,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  return (
    <div className="card">
      <SignumTable registerTable={tableContext} />
    </div>
  );
}
