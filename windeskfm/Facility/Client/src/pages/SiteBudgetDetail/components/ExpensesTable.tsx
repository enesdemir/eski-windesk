import { FilterType, SortDirection } from "@/Enums/Common/common.enum";
import SignumTable from "@/components/SignumTable/SignumTable";
import { useExpensesQuery } from "@/graphql/queries/site/getExpenses.queries.general.hooks";
import { useLazyParams } from "@/hooks/useLazyParams";
import useTable from "@/hooks/useTable";
import { IColumn, ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { columns } from "./expenses.column.tsx";

type ExpensesTableProps = {
  tabInfo?: any;
  refreshFlag: boolean;
};

const ExpensesTable = ({ tabInfo, refreshFlag }: ExpensesTableProps) => {
  const { t } = useTranslation(["common"]);
  const { lazyParams, setLazyParams } = useLazyParams();

  useEffect(() => {
    tableContext?.refetch?.();
  }, [refreshFlag]);

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    isGeneralSearch: true,
  };

  const expensesMapper = (data: any) => {
    if (!data?.expenses.length) {
      return { data: [], totalCount: 0 };
    }
    let expenses = {
      data: data?.expenses,
      totalCount: data?.expensesConnection?.totalCount,
    };
    return expenses;
  };

  const tableContext = useTable({
    columns,
    dataMapper: expensesMapper,
    query: useExpensesQuery,
    queryContext: {
      variables: {
        where: {
          Budget_SOME: {
            uid: tabInfo?.id,
          },
        },
        expensesConnectionWhere2: {
          Budget_SOME: {
            uid: tabInfo?.id,
          },
        },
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
                  [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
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
        expensesConnectionWhere2: {
          OR: query,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  return (
    <>
      <SignumTable registerTable={tableContext} />
    </>
  );
};

export default ExpensesTable;
