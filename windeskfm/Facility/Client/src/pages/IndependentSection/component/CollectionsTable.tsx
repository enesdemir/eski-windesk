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

export default function CollectionsTable() {
  const { t } = useTranslation();
  const [formDia, setFormDia] = React.useState<boolean>(false);
  const [selectedItem, setSelectedItem] = React.useState<any>(null);
  const [selectedWorkspace, setSelectedWorkspace] = React.useState<any>(null);
  const [queryVariables, setQueryVariables] = React.useState<any>({});
  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "name", sortTypeParams: "ASC" });

  const columns: IColumn[] = [
    {
      field: "type",
      header: "Type",
      sortable: false,
      filter: false,
      filterType: "text",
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
      field: "incomeDate",
      header: "Income Date",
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
      field: "amount",
      header: "Amount",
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
      field: "description",
      header: "Description",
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
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
    },
  };
  useEffect(() => {
    // setQueryVariables(
    //   selectedWorkspace?.id
    //     ? {
    //         where: {
    //           Site: {
    //             workSpace_SOME: {
    //               referenceId: String(selectedWorkspace?.id),
    //             },
    //           },
    //         },
    //         virtualSpacesConnectionWhere2: {
    //           Site: {
    //             workSpace_SOME: {
    //               referenceId: String(selectedWorkspace?.id),
    //             },
    //           },
    //         },
    //       }
    //     : {
    //         where: {
    //           Site: {
    //             workSpace_SOME: {
    //               referenceId: null,
    //             },
    //           },
    //         },
    //         virtualSpacesConnectionWhere2: {
    //           Site: {
    //             workSpace_SOME: {
    //               referenceId: null,
    //             },
    //           },
    //         },
    //       },
    // );
  }, [selectedWorkspace, lazyParams]);

  function financeDataMapper() {
    return {
      data: [
        { type: "Tahsilat", incomeDate: "05/01/2024", amount: "749,00 ₺", description: "Aidat Ödemesi - Ocak 2024" },
        {
          type: "Tahsilat",
          incomeDate: "15/01/2024",
          amount: "2.300,00 ₺",
          description: "Isınma Gideri - Doğalgaz Faturası",
        },
        { type: "Tahsilat", incomeDate: "02/02/2024", amount: "749,00 ₺", description: "Aidat Ödemesi - Şubat 2024" },
        { type: "Tahsilat", incomeDate: "20/02/2024", amount: "325,40 ₺", description: "Su Faturası - Daire 5B" },
        { type: "Tahsilat", incomeDate: "05/03/2024", amount: "749,00 ₺", description: "Aidat Ödemesi - Mart 2024" },
        {
          type: "Tahsilat",
          incomeDate: "25/03/2024",
          amount: "150,00 ₺",
          description: "Elektrik Ortak Alan Katılım Payı",
        },
        { type: "Tahsilat", incomeDate: "10/04/2024", amount: "749,00 ₺", description: "Aidat Ödemesi - Nisan 2024" },
      ],
      totalCount: 5,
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
