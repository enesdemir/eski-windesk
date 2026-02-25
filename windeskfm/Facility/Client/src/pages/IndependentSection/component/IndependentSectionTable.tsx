import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { WorkspaceDropdown } from "@/pages/SitesManagement/components/WorkspaceDropdown";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import useTable from "@/hooks/useTable";
import { FilterType } from "@/Enums/Common/common.enum";
import { SortDirection } from "@/Enums/Common/common.enum";
import SignumTable from "@/components/SignumTable/SignumTable";
import { useVirtualSpacesQuery } from "@/graphql/queries/site/spacesByWsId.queries.general.hooks";
import { IColumn } from "@/interfaces/signumTable";
import { createSearchParams, useNavigate } from "react-router-dom";
import { Button } from "primereact/button";
import { useLazyParams } from "@/hooks/useLazyParams";
import { useGetSpacesQuery } from "@/graphql/queries/facility/spaces.queries.general.hooks";
import { useVirtualSpacesForPeriodQuery } from "@/graphql/queries/site/virtualSpaces.queries.general.hooks";

export default function IndependentSectionTable() {
  const { t } = useTranslation();
  const [selectedWorkspace, setSelectedWorkspace] = React.useState<any>(null);
  const [queryVariables, setQueryVariables] = React.useState<any>({});
  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "name", sortTypeParams: "ASC" });

  const BuildingCell = ({ spaceKey }: { spaceKey: string }) => {
    const {
      data: spaceDataByKey,
      loading,
      error,
    } = useGetSpacesQuery({
      variables: { where: { key: spaceKey } },
      skip: !spaceKey,
      fetchPolicy: "cache-first",
    });

    if (loading) return <span>…</span>;
    if (error) return <span>-</span>;

    const buildingName = spaceDataByKey?.spaces?.[0]?.floorOfSpace?.[0]?.blockOfFloor?.[0]?.buildingOfBlock?.[0].name;

    return <span>{buildingName ? buildingName : "-"}</span>;
  };

  const BlockCell = ({ spaceKey }: { spaceKey: string }) => {
    const {
      data: spaceDataByKey,
      loading,
      error,
    } = useGetSpacesQuery({
      variables: { where: { key: spaceKey } },
      skip: !spaceKey,
      fetchPolicy: "cache-first",
    });

    if (loading) return <span>…</span>;
    if (error) return <span>-</span>;

    const blockName = spaceDataByKey?.spaces?.[0]?.floorOfSpace?.[0]?.blockOfFloor?.[0].name;

    return <span>{blockName ? blockName : "-"}</span>;
  };

  const FloorCell = ({ spaceKey }: { spaceKey: string }) => {
    const {
      data: spaceDataByKey,
      loading,
      error,
    } = useGetSpacesQuery({
      variables: { where: { key: spaceKey } },
      skip: !spaceKey,
      fetchPolicy: "cache-first",
    });

    if (loading) return <span>…</span>;
    if (error) return <span>-</span>;

    const floorName = spaceDataByKey?.spaces?.[0]?.floorOfSpace?.[0]?.name;

    return <span>{floorName ? floorName : "-"}</span>;
  };
  const PeriodCell = ({ spaceKey, columnName }: { spaceKey: string; columnName: string }) => {
    const {
      data: virtualSpaceData,
      loading: virtualSpaceLoading,
      error: virtualSpaceError,
    } = useVirtualSpacesForPeriodQuery({
      variables: {
        where: { isDeleted: false, key: spaceKey },
        periodWhere2: { isDeleted: false, endDate: null },
      },
      skip: !spaceKey,
    });
    if (virtualSpaceLoading) return <span>…</span>;
    if (virtualSpaceError) return <span>-</span>;

    const period =
      virtualSpaceData?.virtualSpaces?.[0]?.Period?.find((period: any) => period.periodType === "occupant") ||
      virtualSpaceData?.virtualSpaces?.[0]?.Period?.find((period: any) => period.periodType === "owner");
    if (columnName === "Debt") {
      const debtAmount = period?.Debt?.reduce((acc: number, debt: any) => acc + (debt.amount || 0), 0);
      return <span>{debtAmount !== undefined ? debtAmount : "-"}</span>;
    }
    if (columnName === "name") {
      const periodName = (period?.name ?? "").split(" ");
      return <span>{period?.name && periodName ? t(periodName[0]) + " " + periodName[1] : "-"}</span>;
    }

    return <span>{(period as Record<string, any>)?.[columnName] ?? "-"}</span>;
  };

  const columns: IColumn[] = [
    {
      field: "select",
      header: "Select",
      style: { width: "5em" },
      template: (rowsData: any, dataIndex: number) => {
        const navigate = useNavigate();

        return (
          <>
            <Button
              icon="pi pi-sign-in"
              className="p-button-text p-button-info p-button-lg"
              onClick={() => {
                navigate({
                  pathname: `${rowsData.uid}`,
                  search: createSearchParams({
                    id: rowsData.uid,
                    name: rowsData.name,
                    type: "Unit",
                  }).toString(),
                });
              }}
            />
          </>
        );
      },
    },
    // {
    //   field: "code",
    //   header: "Code",
    //   sortable: true,
    //   filter: true,
    //   filterType: "text",
    //   generalFilter: true,
    //   onFilter: (searchValue: string, searchField: string, searchType: string) => {
    //     return {
    //       where: {
    //         [`${searchField}_${searchType}`]: searchValue,
    //       },
    //       announcementsConnectionWhere2: {
    //         [`${searchField}_${searchType}`]: searchValue,
    //       },
    //     };
    //   },
    // },
    {
      field: "building",
      header: "Building",
      sortable: false,
      filter: false,
      template: (rowData: any) => {
        return <BuildingCell spaceKey={rowData?.key} />;
      },
    },
    {
      field: "block",
      header: "Block",
      sortable: false,
      filter: false,
      template: (rowData: any) => {
        return <BlockCell spaceKey={rowData?.key} />;
      },
    },
    {
      field: "floor",
      header: "Floor",
      sortable: false,
      filter: false,
      template: (rowData: any) => {
        return <FloorCell spaceKey={rowData?.key} />;
      },
    },
    {
      field: "name",
      header: "Apartment",
      sortable: true,
      filter: true,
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
    // {
    //   field: "description",
    //   header: "Description",
    //   sortable: false,
    //   filter: false,
    //   filterType: "text",
    //   generalFilter: false,
    //   onFilter: (searchValue: string, searchField: string, searchType: string) => {
    //     return {
    //       where: {
    //         [`${searchField}_${searchType}`]: searchValue,
    //       },
    //     };
    //   },
    // },
    {
      field: "period",
      header: "Period",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,
      template: (rowData: any) => {
        return <PeriodCell spaceKey={rowData?.key} columnName="name" />;
      },
    },
    {
      field: "subscriberNo",
      header: "Subscriber No",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,
      template: (rowData: any) => {
        return <PeriodCell spaceKey={rowData?.key} columnName="subNo" />;
      },
    },
    // {
    //   field: "startDate",
    //   header: "Start Date",
    //   sortable: false,
    // },
    // {
    //   field: "endDate",
    //   header: "End Date",
    //   sortable: false,
    // },
    {
      field: "balance",
      header: "Balance",
      sortable: false,
      filter: false,
      filterType: "text",
      generalFilter: false,
      template: (rowData: any) => {
        return <PeriodCell spaceKey={rowData?.key} columnName="Debt" />;
      },
    },
  ];

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    isGeneralSearch: true,
  };

  useEffect(() => {
    setQueryVariables(
      selectedWorkspace?.id
        ? {
            where: {
              Site: {
                workSpace_SOME: {
                  referenceId: String(selectedWorkspace?.id),
                },
              },
            },
            virtualSpacesConnectionWhere2: {
              Site: {
                workSpace_SOME: {
                  referenceId: String(selectedWorkspace?.id),
                },
              },
            },
            skip: !selectedWorkspace?.id,
          }
        : {
            where: {
              Site: {
                workSpace_SOME: {
                  referenceId: null,
                },
              },
            },
            virtualSpacesConnectionWhere2: {
              Site: {
                workSpace_SOME: {
                  referenceId: null,
                },
              },
            },
            skip: !selectedWorkspace?.id,
          },
    );
  }, [selectedWorkspace]);

  const spaceMapper = (data: any) => {
    return {
      data: data?.virtualSpaces,
      totalCount: data?.virtualSpacesConnection?.totalCount || 0,
    };
  };

  const tableContext = useTable({
    columns,
    dataMapper: spaceMapper,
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

  const handleWorkspaceChange = (workspaceData: any) => {
    setSelectedWorkspace(workspaceData);
  };

  return (
    <div className="card">
      <WorkspaceDropdown onChange={handleWorkspaceChange} />
      {/* <h2 className="text-2xl font-semibold mb-4">{t("Units")}</h2> */}
      <SignumTable registerTable={tableContext} />
    </div>
  );
}
