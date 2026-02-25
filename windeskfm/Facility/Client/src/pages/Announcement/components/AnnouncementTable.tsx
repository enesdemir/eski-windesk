import moment from "moment-timezone";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@components/SignumComponents";
import { useUpdateAnnouncementMutation } from "@graphql/mutations/announcement/announcement.mutation.hooks";
import { useAnnouncementsQuery } from "@graphql/queries/announcement/announcement.queries.general.hooks";
import useToast from "@hooks/useToast";
import AnnouncementForm from "../forms/AnnouncementForm";
import useTable from "@hooks/useTable";
import SignumTable from "@components/SignumTable/SignumTable";
import { useLazyParams } from "@hooks/useLazyParams";
import { ILazyParams, ITableProps } from "@/interfaces/signumTable";
import { columns } from "../announcement.column";
import { AnnouncementsQuery } from "@/graphql/types/announcement.generalTypes";
import { useAppSelector } from "@/app/hook";
import { SortDirection } from "@/Enums/Common/common.enum";
import { FilterType } from "@/Enums/Common/common.enum";
import { AnnouncementSearchPanel, AnnouncementFilterValues } from "./AnnouncementSearchPanel";

export const AnnouncementTable = ({ isHomePage }: { isHomePage?: boolean }) => {
  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] = useState<AnnouncementsQuery["announcements"][0] | null>(null);
  const [editableId, setEditableId] = useState<number | undefined | null>(null);
  const [formDia, setFormDia] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [filterValues, setFilterValues] = useState<AnnouncementFilterValues>({
    status: null,
    startDate: [],
    endDate: [],
  });

  const { lazyParams, setLazyParams } = useLazyParams();
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const buildDateRange = (dates: (string | Date | Date[] | null | undefined)[] | null | undefined) => {
    if (!dates || dates.length === 0 || !dates[0]) {
      return null;
    }
    const startDate = Array.isArray(dates[0]) ? (dates[0][0] as Date) : (dates[0] as Date);
    if (!startDate) {
      return null;
    }
    const endDate = dates[1] ? (dates[1] as Date) : startDate;
    const start = moment(startDate).tz(timeZone).startOf("day").utc().format("YYYY-MM-DDTHH:mm:ss");
    const end = moment(endDate).tz(timeZone).endOf("day").utc().format("YYYY-MM-DDTHH:mm:ss");
    return { start, end };
  };

  const startDateRange = buildDateRange(filterValues.startDate);
  const endDateRange = buildDateRange(filterValues.endDate);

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
      show: true,
      setSelectedItem: setSelectedItem,
      handleEdit: handleEdit,
      handleDelete: () => setDelDia(true),
    },
    isGeneralSearch: true,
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
          announcementStatus: isHomePage === true ? "1" : filterValues.status ?? undefined,
          announcementMain_SOME: {
            isDeleted: false,
            realm: auth.auth.realm,
          },
          ...(startDateRange ? { startDate_GTE: startDateRange.start, startDate_LTE: startDateRange.end } : {}),
          ...(endDateRange ? { endDate_GTE: endDateRange.start, endDate_LTE: endDateRange.end } : {}),
        },
        announcementsConnectionWhere2: {
          isDeleted: false,
          announcementStatus: isHomePage === true ? "1" : filterValues.status ?? undefined,
          announcementMain_SOME: {
            isDeleted: false,
            realm: auth.auth.realm,
          },
          ...(startDateRange ? { startDate_GTE: startDateRange.start, startDate_LTE: startDateRange.end } : {}),
          ...(endDateRange ? { endDate_GTE: endDateRange.start, endDate_LTE: endDateRange.end } : {}),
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
        return { [`${field}_${FilterType.Matches}`]: `(?i).*${escapeRegExp(searchValue)}.*` };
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

  const applyFilters = (values: AnnouncementFilterValues) => {
    setFilterValues(values);
    setLazyParams((prev: ILazyParams) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
  };

  const clearFilters = () => {
    setFilterValues({
      status: null,
      startDate: [],
      endDate: [],
    });
    setLazyParams((prev: ILazyParams) => ({
      ...prev,
      first: 0,
      page: 0,
    }));
  };

  return (
    <>
      {isHomePage === undefined && <SignumToolbar handleAdd={() => setFormDia(true)} />}

      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            {isHomePage === true && <h4> {t("Announcements")} </h4>}
            {isHomePage === undefined && (
              <AnnouncementSearchPanel value={filterValues} onApply={applyFilters} onClear={clearFilters} />
            )}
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
            <AnnouncementForm
              editableId={editableId}
              handleFormClose={handleFormClose}
              handleFormSubmit={handleFormSubmit}
            />
          )}
        </div>
      </div>
    </>
  );
};
