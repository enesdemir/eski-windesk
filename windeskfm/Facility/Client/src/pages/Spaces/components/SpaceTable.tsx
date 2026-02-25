import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useOnlySpacesQuery } from "@graphql/queries/facility/onlySpaces.queries.general.hooks";
import useToast from "@hooks/useToast";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { columns } from "../space.column";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { OnlySpacesQuery } from "@/graphql/types/facility.generalTypes";

export const SpaceTable = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<OnlySpacesQuery["spaces"][0] | undefined>(undefined);
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);

  const { lazyParams, setLazyParams } = useLazyParams();

  const handleEdit = (rowData: OnlySpacesQuery["spaces"][0]) => {
    setEditableId(rowData.id);
    setFormDia(true);
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: false,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
    },
  };

  const spacesMapper = (data: OnlySpacesQuery) => {
    if (!data?.spaces.length) {
      return { data: [], totalCount: 0 };
    }
    let spaces = {
      data: data?.spaces,
      totalCount: data?.spacesConnection?.totalCount,
    };
    return spaces;
  };

  const tableContext = useTable({
    columns,
    dataMapper: spacesMapper,
    query: useOnlySpacesQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
        },
        spacesConnectionWhere2: {
          isDeleted: false,
        },
        imageOfImagesWhere2: {
          isDeleted: false,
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
        where: {
          OR: query,
        },
        announcementsConnectionWhere2: {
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
      <div className="grid crud-demo" id="SpaceGrid">
        <div className="col-12" id="SpaceColumn">
          <div className="card" id="SpaceCard">
            <SignumTable registerTable={tableContext} />
          </div>
        </div>
      </div>
    </>
  );
};
