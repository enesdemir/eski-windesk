import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { columns } from "../structure.column";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { useGetSpaceQuery } from "@/graphql/queries/facility/facilityStructure.queries.general.hooks";
import { GetSpaceQuery } from "@/graphql/types/facility.generalTypes";
import moment from "moment";
import { StructureType } from "./StructureTreeSelect";
import { defaultSpaceSearchFilterValues, SpaceSearchFilterValues, SpaceSearchPanel } from "./SpaceSearchPanel";

interface SpaceTableProps {
  selectedNode: any;
}

export const SpaceTable: React.FC<SpaceTableProps> = ({ selectedNode }) => {
  const { t, i18n } = useTranslation(["common"]);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const { lazyParams, setLazyParams } = useLazyParams();
  const [filterValues, setFilterValues] = useState<SpaceSearchFilterValues>(defaultSpaceSearchFilterValues);

  useEffect(() => {
    // Reset pagination when selected node changes
    setLazyParams((prev) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
    setFilterValues(defaultSpaceSearchFilterValues);
  }, [selectedNode]);

  const selectedNodeWhere = useMemo(() => {
    if (selectedNode?.type === StructureType.FLOOR) {
      return {
        floorOfSpaceConnection_ALL: {
          node: {
            key: selectedNode.data.key,
          },
        },
      };
    }

    if (selectedNode?.type === StructureType.BLOCK) {
      return {
        floorOfSpaceConnection_ALL: {
          node: {
            blockOfFloorConnection_SOME: {
              node: {
                key: selectedNode.data.key,
              },
            },
          },
        },
      };
    }

    if (selectedNode?.type === StructureType.BUILDING) {
      return {
        floorOfSpaceConnection_ALL: {
          OR: [
            {
              node: {
                blockOfFloorConnection_SOME: {
                  node: {
                    buildingOfBlockConnection_SOME: {
                      node: {
                        key: selectedNode.data.key,
                      },
                    },
                  },
                },
              },
            },
            {
              node: {
                buildingOfFloorConnection_SOME: {
                  node: {
                    key: selectedNode.data.key,
                  },
                },
              },
            },
          ],
        },
      };
    }

    return {};
  }, [selectedNode]);

  const searchPanelWhere = useMemo(() => {
    return {
      ...(filterValues.name?.trim() ? { name_MATCHES: `(?i).*${escapeRegExp(filterValues.name.trim())}.*` } : {}),
      ...(filterValues.isMerged === true
        ? { mergedSpaceAggregate: { count_GT: 0 } }
        : filterValues.isMerged === false
          ? { mergedSpaceAggregate: { count: 0 } }
          : {}),
      ...(filterValues.isDivided === true
        ? { dividedSpaceIntoAggregate: { count_GT: 0 } }
        : filterValues.isDivided === false
          ? { dividedSpaceIntoAggregate: { count: 0 } }
          : {}),
    };
  }, [filterValues]);

  const baseWhere = useMemo(
    () => ({
      isDeleted: false,
      ...selectedNodeWhere,
      ...searchPanelWhere,
    }),
    [selectedNodeWhere, searchPanelWhere],
  );

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    isGeneralSearch: true,
    actionColumns: {
      show: true,
    },
    moreColumn: true,
  };

  const spacesMapper = (data: GetSpaceQuery) => {
    if (!data?.spaces.length) {
      return { data: [], totalCount: 0 };
    }

    let spaces = {
      data: data?.spaces.map((space) => ({
        ...space,
        canRent: space.canRent ? t("Yes") : t("No"),
        mergedSpace: space.mergedSpace.length > 0 ? t("Yes") : t("No"),
        dividedSpace: space.dividedSpaceInto.length > 0 ? t("Yes") : t("No"),
        blocked: space.blocked ? t("Yes") : t("No"),
        status: space.statusByFacilityStatuses.find((status) => status.language === i18n.language)?.name,
        grossArea: space.grossArea,
        netArea: space.netArea,
        createdAt: space.createdAt ? moment(space.createdAt).format('DD.MM.YYYY HH:mm') : '',
        updatedOn: space.updatedOn ? moment(space.updatedOn).format('DD.MM.YYYY HH:mm') : '',
        category: space.category.find((category) => category.language === i18n.language)?.name,
      })),
      totalCount: data?.spacesConnection.totalCount,
    };
    return spaces;
  };

  const tableContext = useTable({
    columns,
    dataMapper: spacesMapper,
    query: useGetSpaceQuery,
    queryContext: {
      variables: {
        where: baseWhere,
        spacesConnectionWhere2: baseWhere,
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
        return { [`${field}_${FilterType.Matches}`]: `(?i).*${escapeRegExp(searchValue)}.*` };
      });

      return {
        where: {
          ...baseWhere,
          OR: query,
        },
        spacesConnectionWhere2: {
          ...baseWhere,
          OR: query,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
    refetchOnMount: true,
    refetchOnPropsChange: true,
  });

  return (
    <>
      <SpaceSearchPanel
        value={filterValues}
        onApply={(values) => {
          setFilterValues(values);
          setLazyParams((prev: ILazyParams) => ({ ...prev, first: 0, page: 0 }));
        }}
        onClear={() => {
          setFilterValues(defaultSpaceSearchFilterValues);
          setLazyParams((prev: ILazyParams) => ({ ...prev, first: 0, page: 0 }));
        }}
      />
      <SignumTable registerTable={tableContext} />
    </>
  );
};
