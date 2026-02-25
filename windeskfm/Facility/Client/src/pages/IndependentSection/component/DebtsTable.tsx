import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { FilterType } from "@/Enums/Common/common.enum";
import { SortDirection } from "@/Enums/Common/common.enum";
import SignumTable from "@/components/SignumTable/SignumTable";
import { useVirtualSpacesQuery } from "@/graphql/queries/site/spacesByWsId.queries.general.hooks";
import { VirtualSpacesQuery } from "@/graphql/types/site.generalTypes";
import { IColumn } from "@/interfaces/signumTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import { useDebtsQuery } from "@/graphql/queries/site/debts.queries.general.hooks";

interface VirtualSpace {
  name: string;
  uid: string;
  referenceId: string;
  __typename: "VirtualSpace";
}

interface PeriodPerson {
  email: string;
  TCKN: string;
  firstName: string;
  lastName: string;
  uid: string;
  __typename: "Person";
  phone?: string;
}

interface PeriodPersonConnection {
  totalCount: number;
  __typename: "PeriodPersonConnection";
}

interface SelectedPeriod {
  name: string;
  startDate: string;
  uid: string;
  subNo: string;
  endDate: string | null;
  periodType: "occupant" | string;
  createdAt: string;
  space: VirtualSpace;
  Person: PeriodPerson[];
  PersonConnection: PeriodPersonConnection;
  __typename: "Period";
  spaceId: string;
}

export default function DebtsTable({ selectedPeriod, spaceId }: { selectedPeriod: SelectedPeriod; spaceId: string }) {
  const { t } = useTranslation();
  const [formDia, setFormDia] = React.useState<boolean>(false);
  const [selectedItem, setSelectedItem] = React.useState<any>(null);
  const [selectedWorkspace, setSelectedWorkspace] = React.useState<any>(null);
  const [queryVariables, setQueryVariables] = React.useState<any>({});
  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "name", sortTypeParams: "ASC" });

  console.log("selectedPeriod", selectedPeriod);
  console.log("spaceId", spaceId);
  const {
    data: deptsData,
    loading,
    error,
  } = useDebtsQuery({
    variables: {
      where: {
        Period_SOME: {
          uid: selectedPeriod?.uid,
        },
      },
      periodWhere2: {
        space: {
          uid: selectedPeriod?.space?.uid,
        },
      },
      spaceWhere2: {
        Site: {
          uid: "0b17a4d0-15a8-45d5-bc9e-b6cf4009ad0e", //doğru id'ler yerleşecek
        },
      },
    },
  });
  console.log("deptsData", deptsData);
  const columns: IColumn[] = [
    {
      field: "createdAt",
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
        };
      },
    },
    {
      field: "dueDate",
      header: "due date",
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
      header: "type",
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
      field: "amount",
      header: "Debt Amount",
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
    const debts = deptsData?.debts || [];

    const mappedData = debts.map((debt: any) => {
      return {
        uid: debt.uid,
        createdAt: debt.createdAt ? new Date(debt.createdAt).toLocaleDateString("tr-TR") : "-",
        dueDate: debt.dueDate ? new Date(debt.dueDate).toLocaleDateString("tr-TR") : "-",
        amount: `${debt.amount?.toFixed(2) || "0.00"} ₺`,
        type: debt.budgetType || "-",
      };
    });

    return {
      data: mappedData,
      totalCount: mappedData.length,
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
