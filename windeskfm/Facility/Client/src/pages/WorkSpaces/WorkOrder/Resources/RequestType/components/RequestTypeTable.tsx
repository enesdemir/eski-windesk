import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import RequestTypeForm from "../forms/RequestTypeForm";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { columns } from "../requestType.column";
import { useAppSelector } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { useRequestTypeByQuery } from "@/graphql/queries/workorder/requestTypeBy.queries.general.hooks";
import { RequestTypeByQuery } from "@/graphql/types/workorder.generalTypes";
import { useDeleteRequestTypeFromWorkSpaceResourcesMutation } from "@/graphql/mutations/workorder/deleteRequestTypeFromWorkSpaceResources.mutation.hooks";

interface Params {
  resourceOwnerId: string;
  resourcesOwner?: string;
  selectedWorkspaceId?: string;
  titleHidden?: boolean;
}

export const RequestTypeTable = ({ resourceOwnerId, resourcesOwner, selectedWorkspaceId, titleHidden }: Params) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const language = useAppSelector((state) => state.language.language);
  const auth = useAppSelector((state) => state.auth);
  const [cursorCache, setCursorCache] = useState<{ [key: number]: string | null }>({ 1: null });

  const { lazyParams, setLazyParams } = useLazyParams({ sortFieldParams: "createdAt", sortTypeParams: "ASC" });
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const handleFormClose = () => {
    setEditableId(null);
    setFormDia(false);
  };

  const handleFormSubmit = () => {
    setEditableId(null);
    tableContext.refetch();
  };

  const [deleteRequestTypeFromWorkSpaceResourcesMutation, { data: deletedData, loading: deletedLoadimg, error }] =
    useDeleteRequestTypeFromWorkSpaceResourcesMutation();

  const handleDelete = () => {
    deleteRequestTypeFromWorkSpaceResourcesMutation({
      variables: {
        idCodeArrayInput: {
          id: resourceOwnerId,
          codes: [selectedItem?.code],
        },
      },
    })
      .then(() => {
        setDelDia(false);
        tableContext.refetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Request Type Deleted"),
          life: 3000,
        });
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    cursorPagination: true,
    removableSort: true,
    actionColumns: {
      show: true,
      setSelectedItem: setSelectedItem,
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
  };

  const dataMapper = (data: RequestTypeByQuery) => {
    if (!data?.workSpaces?.[0]?.workSpaceEnvironments?.requestTypeByConnection?.edges?.length) {
      return { data: [], totalCount: 0, pageInfo: null };
    }

    const requestTypes = {
      data:
        data?.workSpaces?.[0]?.workSpaceEnvironments?.requestTypeByConnection?.edges?.map((edge) => ({
          ...edge.node,
        })) || [],
      totalCount: data?.workSpaces?.[0]?.workSpaceEnvironments?.requestTypeByConnection?.totalCount || 0,
      pageInfo: data?.workSpaces?.[0]?.workSpaceEnvironments?.requestTypeByConnection?.pageInfo || {},
    };

    return requestTypes;
  };

  const tableContext = useTable({
    columns,
    dataMapper: dataMapper,
    query: useRequestTypeByQuery,
    queryContext: {
      variables: {
        workSpacesWhere2: {
          id: parseInt(resourceOwnerId, 10),
          workSpaceEnvironments: {
            requestTypeBy_SOME: {
              language: language,
            },
          },
        },
        requestTypeByConnectionWhere2: {
          edge: {
            isDeleted: false,
          },
          node: {
            language: language,
            isDeleted: false,
          },
        },
      },
    },
    onOptions: (params: ILazyParams) => {
      const targetPage = params.page + 1;
      const afterCursor = cursorCache[targetPage];
      return {
        sort: [
          {
            node: {
              ...(params.sortField !== null
                ? {
                    [`${params.sortField}`]: params.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
                  }
                : {}),
            },
          },
          {
            node: {
              id: params.sortOrder === 1 ? SortDirection.Asc : SortDirection.Desc,
            },
          },
        ],
        first: params.rows,
        after: afterCursor,
      };
    },
    onGlobalFilter: (searchValue: string, searchField: string[]) => {
      const query = searchField.map((field) => {
        return { [`${field}_${FilterType.Matches}`]: `(?i).*${escapeRegExp(searchValue)}.*` };
      });

      return {
        requestTypeByConnectionWhere2: {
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

  useEffect(() => {
    const mappedData = tableContext.memoizedData;

    if (mappedData && mappedData.pageInfo) {
      const pageInfo = mappedData.pageInfo;
      const currentPage = lazyParams.page + 1;

      if (pageInfo.hasNextPage && !cursorCache[currentPage + 1]) {
        setCursorCache((prevCache) => ({
          ...prevCache,
          [currentPage + 1]: pageInfo.endCursor,
        }));
      }
    }
  }, [tableContext.memoizedData]);

  useEffect(() => {
    setCursorCache({ 1: null });

    if (lazyParams.page !== 0) {
      setLazyParams((prev) => ({ ...prev, page: 0, first: 0 }));
    }
  }, [lazyParams.sortField, lazyParams.sortOrder, JSON.stringify(lazyParams.filters)]); 

  return (
    <>
      <SignumToolbar handleAdd={() => setFormDia(true)} />
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <SignumTable registerTable={tableContext} />
          </div>

          {(delDia === true || delAllDia === true) && (
            <SignumDeleteDialog
              delDia={delDia}
              setDelDia={setDelDia}
              handleDeleteItem={handleDelete}
              itemName={selectedItem?.name ?? ""}
              delAllDia={delAllDia}
              setDelAllDia={setDelAllDia}
              loading={deletedLoadimg}
            />
          )}

          {formDia === true && (
            <RequestTypeForm
              editableId={editableId}
              handleFormClose={handleFormClose}
              handleFormSubmit={handleFormSubmit}
              resourceOwnerId={resourceOwnerId}
            />
          )}
        </div>
      </div>
    </>
  );
};
