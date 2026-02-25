import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import WSForm from "../forms/WSForm";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { getColumns } from "../ws.column";
import { useWorkSpacesByUserIdQuery } from "@/graphql/queries/workorder/workSpaces.queries.general.hooks";
import { useAppDispatch, useAppSelector } from "@/app/hook";
import WorkSpaceService from "@/services/workspace";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { setDefaultWorkSpaceByRedux } from "@/features/defaultWorkSpace/defaultWorkSpaceSlice";
import { Customers } from "@/Enums/Common/common.enum";
import env from "@env";

export const WSTable = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<any>({});
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);
  const [worksapceDeleted, setWorkSpaceDeleted] = useState<boolean>(false);
  const { lazyParams, setLazyParams } = useLazyParams();
  const dispatch = useAppDispatch();
  const { items: defaultWorkSpace } = useAppSelector((state) => state.defaultWorkSpace);
  const customerCode = env.VITE_API_CUSTOMER_CODE as string;

  const handleEdit = (rowData: any) => {
    setEditableId(rowData.id);
    setFormDia(true);
  };

  const handleFormClose = () => {
    setEditableId(null);
    setFormDia(false);
  };

  const handleFormSubmit = () => {
    setEditableId(null);
    tableContext.refetch();
  };

  const handleDelete = async () => {
    setLoading(true);
    await WorkSpaceService.removeWorkSpace(selectedItem?.id)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Work Space Deleted"),
          life: 3000,
        });
        setDelDia(false);
        tableContext.refetch();
        setWorkSpaceDeleted(true);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
  };
  const handleSetWorkSpaceAfterDelete = (data: any) => {
    tableContext.refetch();
    dispatch(setDefaultWorkSpaceByRedux(data.data[0]));
    setLoading(false);
    setWorkSpaceDeleted(false);
  };

  const tableProps: ITableProps = {
    lazy: true,
    paginator: true,
    removableSort: true,
    actionColumns: {
      show: customerCode === Customers.IFM ? false : true,
      setSelectedItem: setSelectedItem,
      handleEdit,
      // handleDelete: (rowData: any) => { setSelectedItem(rowData); setDelDia(true); },
    },
    isGeneralSearch: false,
  };

  const wsMapper = (data: any) => {
    if (!data?.workSpaces?.length) {
      return { data: [], totalCount: 0 };
    }
    let workSpaces = {
      data: data?.workSpaces,
      totalCount: data?.workSpacesConnection?.totalCount,
    };
    return workSpaces;
  };

  const tableContext = useTable({
    columns: getColumns(t),
    dataMapper: wsMapper,
    query: useWorkSpacesByUserIdQuery,
    queryContext: {
      variables: {
        workSpacesWhere2: {
          isDeleted: false,
          // hasMemberUsers_SOME: {
          //   referenceId: auth.auth.id,
          // },
        },
        workSpacesConnectionWhere2: {
          isDeleted: false,
          // hasMemberUsers_SOME: {
          //   referenceId: auth.auth.id,
          // },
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
        workSpacesWhere2: {
          OR: query,
        },
        workSpacesConnectionWhere2: {
          OR: query,
        },
      };
    },
    lazyParams,
    setLazyParams,
    tableProps,
  });

  if (worksapceDeleted) {
    tableContext.refetch();
    handleSetWorkSpaceAfterDelete(tableContext?.memoizedData);
  }
  return (
    <>
      <SignumToolbar handleAdd={() => { setEditableId(null); setFormDia(true); }} />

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
              loading={loading}
            />
          )}

          {formDia === true && (
            <WSForm editableId={editableId} handleFormClose={handleFormClose} handleFormSubmit={handleFormSubmit} />
          )}
        </div>
      </div>
    </>
  );
};
