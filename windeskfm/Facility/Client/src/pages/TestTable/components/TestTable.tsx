import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import { useUpdateAnnouncementMutation } from "@graphql/mutations/announcement/announcement.mutation.hooks";
import { useAnnouncementsQuery } from "@graphql/queries/announcement/announcement.queries.general.hooks";
import useToast from "@hooks/useToast";
import TestForm from "../forms/TestForm";
import { TestExport } from "./TestExport";
import { TestImport } from "./TestImport";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { columns } from "../test.column";
import { AnnouncementsQuery } from "@/graphql/types/announcement.generalTypes";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";

export const TestTable = ({ isHomePage }: { isHomePage?: boolean }) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<AnnouncementsQuery["announcements"][0]>({});
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);

  const { lazyParams, setLazyParams } = useLazyParams();

  const handleEdit = (rowData: AnnouncementsQuery["announcements"][0]) => {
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

  const handleDelete = () => {
    let deleteAnnouncement: any = {};

    deleteAnnouncement = {
      updateAnnouncementInput: {
        id: selectedItem?.id?.toString() ?? "",
        payload: {
          updateAnnouncementTypeEnum: "DELETE",
          announcementStatus: "0",
        },
      },
    };

    updateAnnouncementMutation({ variables: deleteAnnouncement })
      .then((res) => {
        setDelDia(false);
        tableContext.refetch();
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Announcement Deleted"),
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
    removableSort: true,
    actionColumns: {
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
      handleDelete: () => setDelDia(true),
    },
    // moreColumn: true,
  };

  const [updateAnnouncementMutation, { loading: updateAnnouncementLoading, error: updateAnnouncementError }] =
    useUpdateAnnouncementMutation();

  const announcementsMapper = (data: AnnouncementsQuery) => {
    if (!data?.announcements.length) {
      return { data: [], totalCount: 0 };
    }
    let announcements = {
      data: data?.announcements,
      totalCount: data?.announcementsConnection?.totalCount,
    };
    return announcements;
  };

  const tableContext = useTable({
    columns,
    dataMapper: announcementsMapper,
    query: useAnnouncementsQuery,
    queryContext: {
      variables: {
        where: {
          isDeleted: false,
          announcementStatus: isHomePage === true ? "1" : undefined,
        },
        announcementsConnectionWhere2: {
          isDeleted: false,
          announcementStatus: isHomePage === true ? "1" : undefined,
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
      {isHomePage === undefined && (
        <SignumToolbar
          handleAdd={() => setFormDia(true)}
          // handleImport={() => {
          //   setImportDia(true);
          // }}
          // handleExport={() => {
          //   setExportDia(true);
          // }}
        />
      )}

      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            {isHomePage === true && <h4> {t("Announcements")} </h4>}
            <SignumTable registerTable={tableContext} />
          </div>

          {(delDia === true || delAllDia === true) && (
            <SignumDeleteDialog
              delDia={delDia}
              setDelDia={setDelDia}
              handleDeleteItem={handleDelete}
              itemName={selectedItem?.title ?? ""}
              delAllDia={delAllDia}
              setDelAllDia={setDelAllDia}
              loading={updateAnnouncementLoading}
            />
          )}

          {formDia === true && (
            <TestForm editableId={editableId} handleFormClose={handleFormClose} handleFormSubmit={handleFormSubmit} />
          )}
        </div>
      </div>
    </>
  );
};
