import { useState } from "react";
import { useTranslation } from "react-i18next";
import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import useToast from "@hooks/useToast";
import SiteForm from "../forms/SiteForm";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { useWorkSpacesByUserIdQuery } from "@/graphql/queries/workorder/workSpaces.queries.general.hooks";
import { useAppDispatch } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { setDefaultWorkSpaceByRedux } from "@/features/defaultWorkSpace/defaultWorkSpaceSlice";
import { IColumn } from "@/interfaces/signumTable";
import useSelectWorkSpace from "@/hooks/useSelectWorkSpace";
import { createSearchParams, useNavigate } from "react-router-dom";
import { Button } from "primereact/button";
import { InputSwitch } from "primereact/inputswitch";
import { useUpdateWorkSpacesMutation } from "@/graphql/mutations/workorder/workspace.mutation.general.hooks";

export const SitesTable = () => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<any>({});
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [worksapceDeleted, setWorkSpaceDeleted] = useState<boolean>(false);
  const { lazyParams, setLazyParams } = useLazyParams();
  const dispatch = useAppDispatch();

  const columns: IColumn[] = [
    {
      field: "select",
      header: "Select",
      style: { width: "5em" },
      template: (rowsData: any, dataIndex: number) => {
        const navigate = useNavigate();
        const { selectWorkSpace } = useSelectWorkSpace();
        return (
          <>
            <Button
              icon="pi pi-sign-in"
              className="p-button-text p-button-info p-button-lg"
              onClick={() => {
                navigate({
                  pathname: `${rowsData.id}`,
                  search: createSearchParams({
                    id: rowsData.id,
                    name: rowsData.name,
                    type: "WorkSpace",
                    wsId: rowsData.id,
                    wsKey: rowsData.key,
                  }).toString(),
                });
                selectWorkSpace(rowsData.id);
              }}
            />
          </>
        );
      },
    },
    {
      field: "name",
      header: "Name",
      sortable: true,
      filter: true,
      filterType: "text",
      generalFilter: true,
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          workSpacesWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          workSpacesConnectionWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      header: "Category",
      field: "category",

      template: (rowData: any) => {
        return <>{t(rowData?.category)}</>;
      },
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          workSpacesWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          workSpacesConnectionWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },
    {
      header: "Time Zone",
      field: "timezone",
      onFilter: (searchValue: string, searchField: string, searchType: string) => {
        return {
          workSpacesWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
          workSpacesConnectionWhere2: {
            [`${searchField}_${searchType}`]: searchValue,
          },
        };
      },
    },

    {
      field: "statusName",
      header: t("Active / Passive"),
      // filter: true,
      // filterType: "boolean",
      generalFilter: false,
      template: (rowData: any) => handleSiteStatusSwitch(rowData),
      style: { width: "8em", textAlign: "center" },
    },
    // {
    //   field: "default",
    //   header: "Default",
    //   style: { width: "5em" },
    //   template: (rowsData: any, dataIndex: number) => {
    //     const { items: defaultWorkSpace } = useAppSelector((state) => state.defaultWorkSpace);
    //     return (
    //       <>
    //         {rowsData.id === defaultWorkSpace?.id ? (
    //           <i className="pi pi-thumbs-up-fill" style={{ color: "var(--primary-color)", fontSize: "1.5rem" }}></i>
    //         ) : (
    //           <i className="pi pi-thumbs-up" style={{ color: "var(--primary-color)", fontSize: "1.5rem" }}></i>
    //         )}
    //       </>
    //     );
    //   },
    //   align: "center",
    // },
  ];

  const handleEdit = (rowData: any) => {
    setEditableId(rowData.id);
    setFormDia(true);
  };

  const handleSiteStatusSwitch = (rowData: any) => {
    return (
      <div className="flex align-items-center justify-content-center">
        <InputSwitch
          className="status-switch"
          checked={!rowData.isDeleted}
          onChange={() => {
            setSelectedItem(rowData);
            setDelDia(true);
          }}
        />
      </div>
    );
  };
  const handleFormClose = () => {
    setEditableId(null);
    setFormDia(false);
  };

  const handleFormSubmit = () => {
    setEditableId(null);
    tableContext.refetch();
  };

  const [updateWorkSpacesMutation, { loading: deleteLoading }] = useUpdateWorkSpacesMutation({
    variables: {
      where: {
        id: 0,
      },
      update: {
        isDeleted: true,
      },
    },
  });

  const handleDelete = async () => {
    setLoading(true);

    await updateWorkSpacesMutation({
      variables: {
        where: {
          id: selectedItem?.id,
        },
        update: {
          isDeleted: !selectedItem?.isDeleted,
        },
      },
    })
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
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
      // handleDelete: () => setDelDia(true),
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
    columns,
    dataMapper: wsMapper,
    query: useWorkSpacesByUserIdQuery,
    queryContext: {
      variables: {
        workSpacesWhere2: {
          // isDeleted: false,
          // hasMemberUsers_SOME: {
          //   referenceId: auth.auth.id,
          // },
        },
        workSpacesConnectionWhere2: {
          // isDeleted: false,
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
              loading={loading}
              change={true}
            />
          )}

          {formDia === true && (
            <SiteForm editableId={editableId} handleFormClose={handleFormClose} handleFormSubmit={handleFormSubmit} />
          )}
        </div>
      </div>
    </>
  );
};