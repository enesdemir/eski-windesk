import { useState } from "react";
import { SignumToolbar } from "@components/SignumComponents";
import { useTranslation } from "react-i18next";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { useFacilityOperationsMainsQuery } from "@/graphql/queries/facility/facilityOperations.queries.general.hooks";
import { SortDirection, FilterType } from "@/Enums/Common/common.enum";
import { useAppSelector } from "@/app/hook";
import { Tag } from "primereact/tag";
import moment from "moment";
import AlarmActionDialog from "./components/AlarmActionDialog";
import { AlarmActionFilterValues, AlarmActionsSearchPanel } from "./AlarmActionsSearchPanel";

function AlarmActionsPage() {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);
  const { lazyParams, setLazyParams } = useLazyParams();
  const [dialogVisible, setDialogVisible] = useState(false);
  const defaultFilterValues: AlarmActionFilterValues = {
    name: "",
    operationType: "",
    createdAtRange: null,
  };
  const [filterValues, setFilterValues] = useState<AlarmActionFilterValues>(defaultFilterValues);

  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const buildDateRange = (range: [Date | null, Date | null] | null): { start: string; end: string } | null => {
    if (!range || (!range[0] && !range[1])) return null;
    const start = range[0] ? new Date(range[0]) : range[1] ? new Date(range[1]) : null;
    const end = range[1] ? new Date(range[1]) : range[0] ? new Date(range[0]) : null;
    if (!start || !end) return null;
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return { start: start.toISOString(), end: end.toISOString() };
  };
  const createdAtRange = buildDateRange(filterValues.createdAtRange);

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    isGeneralSearch: false,
    moreColumn: true,
  };

  const columns = [
    {
      field: "name",
      header: t("Operation Name"),
      template: (rowData: any) => {
        return <span>{rowData.name}</span>;
      },
    },
    {
      field: "operation_type",
      header: t("Operation Type"),
      template: (rowData: any) => {
        return <Tag value={t(rowData.operation_type)} severity="info" className="text-sm" />;
      },
    },
    {
      field: "createdAt",
      header: t("Created At"),
      template: (rowData: any) => {
        return <span>{moment(rowData.createdAt).format("DD/MM/YYYY HH:mm")}</span>;
      },
    },
  ];

  const dataMapper = (data: any) => {
    if (!data?.facilityOperationsMains?.[0]?.parentOfFacilityOperations) {
      return { data: [], totalCount: 0 };
    }
    return {
      data: data.facilityOperationsMains[0].parentOfFacilityOperations,
      totalCount: data.facilityOperationsMains[0].parentOfFacilityOperationsConnection?.totalCount || 0,
    };
  };

  const tableContext = useTable({
    columns,
    dataMapper,
    query: useFacilityOperationsMainsQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          realm: auth.auth.realm,
        },
        parentOfFacilityOperationsWhere2: {
          isDeleted: false,
          operation_type_IN: ["alarm-location", "alarm-device"],
          ...(filterValues.name?.trim() ? { name_MATCHES: `(?i).*${escapeRegExp(filterValues.name.trim())}.*` } : {}),
          ...(filterValues.operationType?.trim()
            ? { operation_type_MATCHES: `(?i).*${escapeRegExp(filterValues.operationType.trim())}.*` }
            : {}),
          ...(createdAtRange ? { createdAt_GTE: createdAtRange.start, createdAt_LTE: createdAtRange.end } : {}),
        },
        parentOfFacilityOperationsConnectionWhere2: {
          node: {
            isDeleted: false,
            ...(filterValues.name?.trim() ? { name_MATCHES: `(?i).*${escapeRegExp(filterValues.name.trim())}.*` } : {}),
            ...(filterValues.operationType?.trim()
              ? { operation_type_MATCHES: `(?i).*${escapeRegExp(filterValues.operationType.trim())}.*` }
              : {}),
            ...(createdAtRange ? { createdAt_GTE: createdAtRange.start, createdAt_LTE: createdAtRange.end } : {}),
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
        parentOfFacilityOperationsWhere2: {
          OR: query,
        },
        parentOfFacilityOperationsConnectionWhere2: {
          node: {
            OR: query,
          },
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  return (
    <>
      <SignumToolbar handleAdd={() => setDialogVisible(true)} />
      <div className="grid crud-demo">
        <div className="col-12">
          <div className="card">
            <AlarmActionsSearchPanel
              value={filterValues}
              onApply={(values) => {
                setFilterValues(values);
                setLazyParams((prev: ILazyParams) => ({ ...prev, first: 0, page: 0 }));
              }}
              onClear={() => {
                setFilterValues(defaultFilterValues);
                setLazyParams((prev: ILazyParams) => ({ ...prev, first: 0, page: 0 }));
              }}
            />
            <SignumTable registerTable={tableContext} />
          </div>
        </div>
      </div>

      <AlarmActionDialog
        visible={dialogVisible}
        onHide={() => setDialogVisible(false)}
        onSuccess={() => tableContext.refetch()}
      />
    </>
  );
}

export default AlarmActionsPage;
