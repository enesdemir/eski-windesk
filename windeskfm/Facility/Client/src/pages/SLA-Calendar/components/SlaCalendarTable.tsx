import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { SignumColumn, SignumDataTable } from "../../../components/SignumComponents/SignumDataTable";
import { SlaCalendarForm } from "../forms/SlaCalendarForm";
import { useSlaCalendarsQuery } from "../../../graphql/queries/workorder/slaCalendar.queries.general.hooks";
import { useAppSelector } from "../../../app/hook";
import { Column } from "primereact/column";
import { FilterMatchMode } from "primereact/api";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import { SLACalendarAdvanceSearch } from "./SLACalendarAdvanceSearch";
import SLACalendarDaysForm from "../forms/SLACalendarDaysForm";
import EditSlaCalendarForm from "../forms/EditSlaCalendarForm";
import { useDeleteSlaCalendarMutation } from "../../../graphql/mutations/workorder/slaCalendar.mutation.hooks";
import useToast from "../../../hooks/useToast";

interface IColumn {
  field: string;
  header: string;
}

interface ISlaCalendar {
  createdAt: string;
  description: string;
  id: number;
  isActive: boolean;
  key: string;
  name: string;
  tag: string[];
}

export default function SlaCalendarTable() {
  let emptySLACalendar = {
    id: "",
    isActive: false,
    description: "",
    name: "",
    tag: [],
  };
  const { t } = useTranslation(["common"]);
  const columns = [{ field: "tag", header: t("Tag") }];
  const [addDia, setAddDia] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
  const [loadingCount, setLoadingCount] = useState<boolean>(false);
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  const [searchKey, setSearchKey] = useState("");
  const [isSortable, setIsSortable] = useState<boolean>(true);
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);
  const [daysDia, setDaysDia] = useState<boolean>(false);
  const [selectedSlaCalendar, setSelectedSlaCalendar] = useState<ISlaCalendar>();
  const [delDia, setDelDia] = useState<boolean>(false);
  const [slaCalendar, setSlaCalendar] = useState(emptySLACalendar);
  const { toast } = useToast();
  const [loadingTest, setLoadingTest] = useState<boolean>(false);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const dtRef = useRef<any>(null);
  let refColumnSearchField: any = useRef("name_CONTAINS");
  const [selectSearchType, setselectSearchType] = useState<string>("MATCHES");
  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["name"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });

  const columnSearch =
    columnSearchKey === ""
      ? null
      : selectSearchType == "MATCHES"
        ? { [`${refColumnSearchField.current}`]: `(?i).*${escapeRegExp(columnSearchKey)}.*` }
        : { [`${refColumnSearchField.current}`]: columnSearchKey };

  const generalSearch =
    searchKey === ""
      ? null
      : [
          {
            name_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },
        ];

  const {
    data: slaCalendarData,
    loading: slaCalendarLoading,
    // error: slaCalendarErr,
    refetch: slaCalendarRefetch,
  } = useSlaCalendarsQuery({
    variables: {
      where: {
        isDeleted: false,
        // realm: auth.auth.realm,
        OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
      },
      options: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        sort: [
          {
            [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? "DESC" : "ASC",
          },
        ],
      },
      parentOfWorkingHourConnectionWhere2: {
        node: {
          isDeleted: false,
        },
      },
    },
  });

  useEffect(() => {
    setSelectedColumns([]);
  }, []);

  const getSlaCalendarDatas = (res: any) => {
    let slaCalendar = res?.slaCalendars?.[0]?.childOfSlaCalendarMain?.[0]?.parentOfSlaCalendar;
    return slaCalendar;
  };

  const memorizedSlaCalendarData = useMemo(() => getSlaCalendarDatas(slaCalendarData), [slaCalendarData, searchKey]);

  const [deleteSlaCalendarMutation, { data: slaCalendarDeleteData, loading: slaCalendarDeleteLoading, error }] =
    useDeleteSlaCalendarMutation();

  const handleEdit = (rowData: any) => {
    setSelectedSlaCalendar(rowData);
    // setIsUpdate(true);
    // setSelectedNodeKey(rowData.key);
    // setSelectedNodeId(rowData.id);
    setEditDia(true);
  };

  const handleDelete = (rowData: any) => {
    setSlaCalendar(rowData);
    setDelDia(true);
  };
  const handleSlaCalendarDays = (rowData: any) => {
    setSelectedSlaCalendar(rowData);
    setDaysDia(true);
  };

  const tagTemplate = (rowData: any) => {
    return <span>{rowData.tag.toString()}</span>;
  };
  const handleReset = async () => {
    // column search reset
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }

    setSearchKey("");
    setColumnSearchKey("");

    setLazyParams({
      first: 0,
      rows: 10,
      page: 0,
      sortField: "createdAt",
      sortOrder: 1,
      filters: {},
      orderByColumn: ["name"],
    });

    slaCalendarRefetch();
  };

  const columnComponents = selectedColumns?.map((col: any) => {
    return (
      <Column
        key={col.field}
        field={col.field}
        header={col.header}
        // filter
        // filterField={col.field}
        // filterMatchModeOptions={matchModes}
        // onFilterApplyClick={onFilterApplyClick}
        sortable={col.field === "tag" ? false : isSortable}
        onFilterClear={handleReset}
        showFilterOperator={false}
        filterPlaceholder={t("Search")}
        // filterClear={filterClearTemplate}
        // filterApply={filterApplyTemplate}
        showAddButton={false}
        body={col.field === "tag" ? tagTemplate : null}
      />
    );
  });

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };
  const countTemplate = () => {
    const counts = t("Showing {first} to {last} of {totalRecords} records");
    return loadingCount === true ? "Loading..." : counts;
  };

  const onColumnToggle = (event: any) => {
    let selectedColumns = event.value;
    let orderedSelectedColumns = columns.filter((col) =>
      selectedColumns.some((sCol: { field: string }) => sCol.field === col.field),
    );
    setSelectedColumns(orderedSelectedColumns);
  };

  const onFilterApplyClick = (e: any) => {
    let _searchKey = e.constraints.constraints[0].value;

    let searchType = e.constraints.constraints[0].matchMode.toUpperCase();
    if (searchType === "STARTSWITH") {
      searchType = "STARTS_WITH";
    }

    if (searchType === "ENDSWITH") {
      searchType = "ENDS_WITH";
    }

    if (searchType === "CONTAINS") {
      searchType = "MATCHES";
    }
    setselectSearchType(searchType);
    setColumnSearchKey(_searchKey);

    refColumnSearchField.current = e.field + "_" + searchType;
    slaCalendarRefetch();
  };

  const deleteSlaCalendar = () => {
    let deleteItems: any = {};

    deleteItems = {
      deleteSlaCalendarInput: {
        id: slaCalendar.id,
        // isDeleted: true,
      },
    };

    deleteSlaCalendarMutation({ variables: deleteItems })
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("SLA Calendar Deleted"),
          life: 3000,
        });

        setDelDia(false);
        slaCalendarRefetch();
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  return (
    <>
      <div className="col-12 sla-calendar-table">
        <SignumToolbar
          addTitle={t("Add SLA Calendar")}
          fieldString={t("SLA Calendar")}
          // handleImport={() => setImportDia(true)}
          // handleExport={() => setExportDia(true)}
          handleAdd={() => setAddDia(true)}
        />
        <div className="grid crud-demo" id="ComponentGrid">
          <div className="col-12" id="ComponentColumn">
            <div className="card" id="ComponentCard">
              <SLACalendarAdvanceSearch
                handleGlobalReset={handleReset}
                setSearchKey={setSearchKey}
                visible={advancedSearchVisible}
                setVisible={setAdvancedSearchVisible}
              />
              <SignumDataTable
                value={memorizedSlaCalendarData}
                rows={lazyParams.rows}
                tableHeader={t("SLA Calendar List")}
                handleReset={handleReset}
                loading={slaCalendarLoading}
                ref={dtRef}
                onSort={onSort}
                onPage={onPage}
                first={lazyParams.first}
                totalRecords={
                  slaCalendarData?.slaCalendars?.[0]?.childOfSlaCalendarMain?.[0].parentOfSlaCalendarAggregate?.count
                }
                sortField={lazyParams.sortField}
                sortOrder={lazyParams.sortOrder}
                //   selection={selectedData}
                //   onSelectionChange={(e: any) => {
                //     setSelectedData(e.value);
                //     setSelectedDataKeys(e.value.map((item: any) => item.key));
                //     setSelectedDataIDs(e.value.map((item: any) => item.id));
                //   }}
                //   filterMatchModeOptions={matchModes}
                onFilterApplyClick={onFilterApplyClick}
                onFilterClear={handleReset}
                currentPageReportTemplate={countTemplate()}
                onColumnToggle={onColumnToggle}
                selectedColumns={selectedColumns}
                sortable={isSortable}
                handleColumnSelect={() => setColumnShowDia(true)}
                handleDelete={handleDelete}
                handleSlaCalendarDays={handleSlaCalendarDays}
                //   handleDeleteAll={() => {
                //     setDelAllDia(true);
                //   }}
                handleEdit={handleEdit}
                tagTemplate={tagTemplate}
                isMoreColumnShow={true}
                isSelectionBoxPassive={true}
              >
                {SignumColumn("name", t("Name"), "name", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                  isFilter: true,
                })}

                {SignumColumn("description", t("Description"), "description", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  sortable: true,
                  isFilter: true,
                })}

                {columnComponents}
              </SignumDataTable>
              <Dialog
                header={t("More Columns")}
                visible={columnShowDia}
                style={{ width: "35%", height: "20%" }}
                onHide={() => {
                  setColumnShowDia(false);
                }}
                blockScroll
              >
                <MultiSelect
                  value={selectedColumns}
                  options={columns}
                  optionLabel="header"
                  onChange={onColumnToggle}
                  placeholder={t("Select Column")}
                  style={{ width: "100%" }}
                />
              </Dialog>
            </div>
            {delDia && (
              <SignumDeleteDialog
                delDia={delDia}
                setDelDia={setDelDia}
                handleDeleteItem={deleteSlaCalendar}
                itemName={slaCalendar?.name}
                loading={slaCalendarDeleteLoading}
              />
            )}
            {addDia && (
              <SlaCalendarForm
                addDia={addDia}
                setAddDia={setAddDia}
                setSubmitted={setSubmitted}
                submitted={submitted}
                slaCalendarRefetch={slaCalendarRefetch}
              />
            )}
            {editDia && (
              <EditSlaCalendarForm
                submitted={submitted}
                setSubmitted={setSubmitted}
                editDia={editDia}
                setEditDia={setEditDia}
                slaCalendarRefetch={slaCalendarRefetch}
                // getSLA={handleGetSLAs}
                selectedSlaCalendar={selectedSlaCalendar}
                loading={slaCalendarLoading}
              />
            )}
            {daysDia && (
              <SLACalendarDaysForm
                daysDia={daysDia}
                setDaysDia={setDaysDia}
                slaCalendarRefetch={slaCalendarRefetch}
                selectedSlaCalendar={selectedSlaCalendar}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
