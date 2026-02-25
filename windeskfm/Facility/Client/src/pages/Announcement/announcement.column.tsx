import moment from "moment";
import { IColumn } from "@/interfaces/signumTable";
import { t } from "i18next";

export const columns: IColumn[] = [
  {
    field: "title",
    header: "Title",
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
  {
    field: "description",
    header: "Description",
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
  {
    field: "announcementStatus",
    header: "Status",
    sortable: true,
    filter: false,
    filterType: "text",
    generalFilter: false,
    template: (rowsData: any, dataIndex: number) => {
      const status = Number(rowsData?.announcementStatus);
      return <span>{status === 1 ? t("Active") : t("Passive")}</span>;
    },
  },
  {
    field: "startDate",
    header: "Start Date",
    sortable: true,
    filter: false,
    filterType: "date",
    generalFilter: false,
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
    template: (rowsData: any, dataIndex: number) => {
      return (
        <>
          <span>{moment(rowsData?.startDate).format("DD.MM.YYYY HH:mm")} </span>
        </>
      );
    },
  },
  {
    field: "endDate",
    header: "End Date",
    sortable: true,
    filter: false,
    filterType: "date",
    generalFilter: false,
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
    template: (rowsData: any, dataIndex: number) => {
      return (
        <>
          <span>{moment(rowsData?.endDate).format("DD.MM.YYYY HH:mm")} </span>
        </>
      );
    },
  },
];
