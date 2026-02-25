import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@/components/SignumComponents";
import useToast from "@/hooks/useToast";
import WorkspaceGroupsService from "@/services/workspaceGroups";
import { FolderProjectGroupForm } from "../forms/FolderProjectGroupForm";
import { FolderProjectGroupUsersTable } from "../FolderProjectGroupUsersTable/FolderProjectGroupUsersTable";
import { useLazyParams } from "@/hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import SignumTable from "@/components/SignumTable/SignumTable";
import useTable from "@/hooks/useTable";
import {
  useFolderGroupsQuery,
  useProjectGroupsQuery,
} from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import { folderColumns, projectColumns } from "./folderProjectGroups.column";
import { FolderGroupsQuery, ProjectGroupsQuery, WorkSpaceGroupsQuery } from "@/graphql/types/workorder.generalTypes";
import { ContainerType } from "@/services/admin";
import { useSocketListener } from "@/socket/useSocketListener";
import { SocketTypeEnum } from "@/socket/socket.type.enum";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";

interface Params {
  selectedWorkspaceId: string;
  selectedFolderProjectId: string;
  selectedType: string;
}

export const FolderProjectGroupsTable = React.forwardRef(
  ({ selectedWorkspaceId, selectedFolderProjectId, selectedType }: Params) => {
    const { t } = useTranslation(["common"]);
    const { toast } = useToast();
    const [delDia, setDelDia] = useState<boolean>(false);
    const [selectedItem, setSelectedItem] = useState<any>({});
    const [editableId, setEditableId] = useState<number | undefined | null>(null);
    const [formDia, setFormDia] = useState<boolean>(false);
    const [showGroupUsersDia, setShowGroupUsersDia] = useState(false);

    const { lazyParams, setLazyParams } = useLazyParams();

    const handleEdit = (rowData: WorkSpaceGroupsQuery["workSpaces"][0]["usingWorkspaceAsUserGroupUserGroups"][0]) => {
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

    const handleWorkspaceGroupUsers = () => {
      setShowGroupUsersDia(true);
    };

    const folderGroupsMapper = (data: FolderGroupsQuery) => {
      if (!data?.folders?.[0]?.usingFolderAsUserGroupUserGroups) {
        return { data: [], totalCount: 0 };
      }
      let folderGroups = {
        data: data?.folders?.[0]?.usingFolderAsUserGroupUserGroups,
        totalCount: data?.folders?.[0]?.usingFolderAsUserGroupUserGroupsAggregate?.count,
      };
      return folderGroups;
    };

    const projectGroupsMapper = (data: ProjectGroupsQuery) => {
      if (!data?.projects?.[0]?.usingProjectAsUserGroupUserGroups) {
        return { data: [], totalCount: 0 };
      }
      let projectGroups = {
        data: data?.projects?.[0]?.usingProjectAsUserGroupUserGroups,
        totalCount: data?.projects?.[0]?.usingProjectAsUserGroupUserGroupsAggregate?.count,
      };
      return projectGroups;
    };

    const tableProps: ITableProps = {
      lazy: true,
      paginator: true,
      removableSort: true,
      actionColumns: {
        show: true,
        setSelectedItem: setSelectedItem,
        handleWorkspaceGroupUsers: handleWorkspaceGroupUsers,
        handleEdit: handleEdit,
        handleDelete: () => setDelDia(true),
      },
      isGeneralSearch: false,
    };

    const tableContext = useTable({
      columns: selectedType === ContainerType.Folder ? folderColumns : projectColumns,
      dataMapper: selectedType === ContainerType.Folder ? folderGroupsMapper : projectGroupsMapper,
      query: selectedType === ContainerType.Folder ? useFolderGroupsQuery : useProjectGroupsQuery,
      queryContext: {
        variables: {
          where: {
            id: +selectedFolderProjectId,
            isDeleted: false,
          },
          ...(selectedType === ContainerType.Folder
            ? {
                usingFolderAsUserGroupUserGroupsWhere2: {
                  isDeleted: false,
                },
                usingFolderAsUserGroupUserGroupsAggregateWhere2: {
                  isDeleted: false,
                },
              }
            : selectedType === ContainerType.Project
              ? {
                  usingProjectAsUserGroupUserGroupsWhere2: {
                    isDeleted: false,
                  },
                  usingProjectAsUserGroupUserGroupsAggregateWhere2: {
                    isDeleted: false,
                  },
                }
              : {}),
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

        switch (selectedType) {
          case ContainerType.Folder:
            return {
              usingFolderAsUserGroupUserGroupsWhere2: {
                OR: query,
              },
              usingFolderAsUserGroupUserGroupsAggregateWhere2: {
                OR: query,
              },
            };
          case ContainerType.Project:
            return {
              usingProjectAsUserGroupUserGroupsWhere2: {
                OR: query,
              },
              usingProjectAsUserGroupUserGroupsAggregateWhere2: {
                OR: query,
              },
            };
          default:
            return {};
        }
      },
      lazyParams,
      setLazyParams,
      tableProps,
    });

    const handleDelete = async () => {
      // await WorkspaceGroupsService.deleteGroup(selectedItem?.referenceId, selectedWorkspaceId)
      //   .then(async (response) => {
      //     toast?.current?.show({
      //       severity: "success",
      //       summary: t("Successful"),
      //       detail: t("Group <group_name> has deleted successfully", { name: selectedItem?.name }),
      //       life: 3000,
      //     });
      //     tableContext.refetch();
      //     setDelDia(false);
      //   })
      //   .catch((error) => {
      //     toast?.current?.show({
      //       severity: "error",
      //       summary: t("Error"),
      //       detail: error.response ? error.response.data.message : error.message,
      //       life: 3000,
      //     });
      //   });

      // await FolderService.deleteGroup(
      //   selectedItem?.referenceId,
      //   selectedWorkspaceId,
      //   selectedFolderProjectId,
      //   selectedType,
      // )
      await WorkspaceGroupsService.deleteGroupV2(selectedType, selectedItem?.referenceId, selectedFolderProjectId)
        .then(async (response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Group <group_name> has deleted successfully", { name: selectedItem?.name }),
            life: 3000,
          });
          tableContext.refetch();
          setDelDia(false);
        })
        .catch((error) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: error.response ? error.response.data.message : error.message,
            life: 3000,
          });
        });
    };

    useSocketListener(SocketTypeEnum.WorkSpace_Group_Refetch, () => {
      handleFormSubmit && handleFormSubmit();
      handleFormClose && handleFormClose();
    });

    return (
      <>
        <SignumToolbar handleAdd={() => setFormDia(true)} />

        <div className="grid crud-demo">
          <div className="col-12">
            <SignumTable registerTable={tableContext} />
          </div>

          {formDia === true && (
            <FolderProjectGroupForm
              editableId={editableId}
              selectedWorkspaceId={selectedWorkspaceId}
              selectedFolderProjectId={selectedFolderProjectId}
              selectedType={selectedType}
              handleFormClose={handleFormClose}
              handleFormSubmit={handleFormSubmit}
            />
          )}

          <SignumDeleteDialog
            delDia={delDia}
            handleDeleteItem={handleDelete}
            setDelDia={setDelDia}
            itemName={selectedItem?.name ?? ""}
          />

          {showGroupUsersDia && (
            <FolderProjectGroupUsersTable
              showGroupUsersDia={showGroupUsersDia}
              setShowGroupUsersDia={setShowGroupUsersDia}
              selectedGroup={selectedItem}
              selectedWorkspaceId={selectedWorkspaceId}
              selectedFolderProjectId={selectedFolderProjectId}
              selectedType={selectedType}
            />
          )}
        </div>
      </>
    );
  },
);
