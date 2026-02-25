import moment from "moment";
import { IColumn } from "@/interfaces/signumTable";

const testFilterOptions = [
  { label: "Test 1", value: "deneme" },
  { label: "Test 2", value: "edwdewd" },
  { label: "Test 3", value: "Test 3" },
];

const testFilterOptions2 = [
  { label: "Test 1", value: "gtfghbgtfd" },
  { label: "Test 2", value: "edfc" },
  { label: "Test 3", value: "Iste" },
];

export const columns: IColumn[] = [
  {
    field: "title",
    header: "Title",
    sortable: true,
    // moreColumn: true,
    filter: true,
    filterType: "text",
    // filterOptions: testFilterOptions,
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
    // filterOptions: testFilterOptions2,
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
    field: "startDate",
    header: "Start Date",
    sortable: true,
    filter: true,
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
    filter: true,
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
