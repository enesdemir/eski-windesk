import moment from "moment";
import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";
import { MultiSelect } from "primereact/multiselect";
import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import { useAppSelector } from "../../../app/hook";
import { SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { SignumColumn, SignumDataTable } from "../../../components/SignumComponents/SignumDataTable";
import { useDeleteCheckListMutation } from "../../../graphql/mutations/workorder/checklist.mutation.hooks";
import { useCopy_ChecklistMutation } from "../../../graphql/mutations/workorder/copyChecklist.hooks";
import { useChecklistsQuery } from "../../../graphql/queries/workorder/checklist.queries.general.hooks";
import useToast from "../../../hooks/useToast";
import ComponentService from "../../../services/components";
import CreateCheckListForm from "../forms/CreateCheckListForm";
import { CheckListAdvanceSearch } from "./CheckListAdvanceSearch";
import {
  buildCheckListSearchWhere,
  CheckListSearchPanel,
  type CheckListSearchFilters,
} from "./CheckListSearchPanel";

interface IChecklist {
  createdAt: string;
  description: string;
  estimatedTime: string;
  id: number;
  isActive: boolean;
  key: string;
  labels: string;
  name: string;
  tag: string[];
  timeType: string;
  validityStatus: string;
  versionNo: string;
}

interface IColumn {
  field: string;
  header: string;
}

export const CheckListTable = forwardRef(({}, ref: React.Ref<any>) => {
  let emptyCheckList = {
    id: "",
    totalTime: "",
    description: "",
    name: "",
    tag: [],
  };

  const { t } = useTranslation(["common"]);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["createdAt"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });

  const [selectedColumn, setSelectedColumn] = useState<string>("");
  const columns = [{ field: "serialNo", header: t("Serial No") }];
  const [addDia, setAddDia] = useState<boolean>(false);
  const [searchKey, setSearchKey] = useState("");
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  const { toast } = useToast();
  const [editDia, setEditDia] = useState<boolean>(false);
  const [cloneDia, setCloneDia] = useState<boolean>(false);
  const [selectedCloneDataChecklist, setSelectedCloneDataChecklist] = useState<any>();
  const [checkList, setCheckList] = useState(emptyCheckList);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  const dtRef = useRef<any>(null);
  const [selectedData, setSelectedData] = useState(null);
  const [selectedDataIDs, setSelectedDataIDs] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [deleteButton, setDeleteButton] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [selectedUpdateChecklist, setSelectedUpdateDataChecklist] = useState<IChecklist>();
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);
  const language = useAppSelector((state) => state.language.language);
  const workspaceTimezone = useAppSelector((state) => state.defaultWorkSpace.items?.timezone);
  const { type: checkListType } = useParams();

  const [searchFilters, setSearchFilters] = useState<CheckListSearchFilters>({
    validityDateRange: null,
    estimatedTime: null,
    checklistType: null,
  });

  const checkListTypeCode = searchFilters.checklistType ?? checkListType ?? null;
  const searchWherePart = useMemo(
    () => buildCheckListSearchWhere(searchFilters, workspaceTimezone),
    [searchFilters, workspaceTimezone],
  );

  let refColumnSearchField: any = useRef("name_CONTAINS");
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [selectSearchType, setselectSearchType] = useState<string>("MATCHES");
  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];
  // Checklists
  // const [checklistTypes] = useState<[string, string]>([t("Maintenance"), t("Support")]);

  const checklistTypes = [
    { name: t("Maintenance"), value: "Maintenance" },
    { name: t("Support"), value: "Support" },
  ];

  const timeTypes = [
    { name: t("Day"), value: "day" },
    { name: t("Hour"), value: "hour" },
  ];

  useEffect(() => {
    if (selectedDataIDs.length > 1) {
      setDeleteButton(true);
    } else {
      setDeleteButton(false);
    }
  }, [selectedDataIDs]);

  useEffect(() => {
    setSelectedData(null);
  }, [lazyParams]);

  useEffect(() => {
    setSelectedColumns([]);
  }, []);

  const columnSearch =
    columnSearchKey === ""
      ? null
      : selectedColumn === "checklistType"
        ? {
            checkListType_SOME: {
              code: columnSearchKey,
            },
          }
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
          {
            description_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },
          {
            estimatedTime_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },
          {
            timeType_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },
          {
            versionNo_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },
        ];

  const orClause = useMemo(
    () => [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
    [generalSearch, columnSearch],
  );

  const {
    data: checkListData,
    loading: checkListLoading,
    error: checkListError,
    refetch: checkListRefetch,
    client,
  } = useChecklistsQuery({
    notifyOnNetworkStatusChange: true,
    variables: {
      options: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        sort: [
          {
            [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? "DESC" : "ASC",
          },
        ],
      },
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfCheckListWhere2: {
        isDeleted: false,
        ...(checkListTypeCode
          ? {
              checkListTypeConnection_SOME: {
                edge: { isDeleted: false },
                node: {
                  isDeleted: false,
                  isActive: true,
                  code: checkListTypeCode,
                  language,
                },
              },
            }
          : {}),
        ...searchWherePart,
        ...(orClause.length > 0 ? { OR: orClause } : {}),
      },
      parentOfCheckListAggregateWhere2: {
        isDeleted: false,
        ...(checkListTypeCode
          ? {
              checkListTypeConnection_SOME: {
                edge: { isDeleted: false },
                node: {
                  isDeleted: false,
                  isActive: true,
                  code: checkListTypeCode,
                  language,
                },
              },
            }
          : {}),
        ...searchWherePart,
        ...(orClause.length > 0 ? { OR: orClause } : {}),
      },
    },
  });

  const [deleteCheckListMutation, { loading: deleteCheckListLoading, error: deleteCheckListError }] =
    useDeleteCheckListMutation({
      variables: {
        deleteCheckListInput: {
          id: null,
        },
      },
    });
  const [copyChecklistMutation, { data: cloneData, loading: cloneLoading, error: cloneError }] =
    useCopy_ChecklistMutation({
      variables: {
        copyChecklistInput: {
          id: selectedCloneDataChecklist?.id,
        },
      },
    });

  const newCheklistData = (res: any) => {
    if (!res?.checkListMains[0]?.parentOfCheckList.length) return [];
    let checklists = res?.checkListMains[0]?.parentOfCheckList;
    checklists = checklists.map((checkList: any) => {
      return { ...checkList, checklistType: checkList?.checkListTypeConnection?.edges?.[0]?.node?.name };
    });
    return checklists;
  };

  const memorizedCheklistData = useMemo(() => newCheklistData(checkListData), [checkListData, searchKey]);

  const handleEdit = (rowData: any) => {
    setSelectedUpdateDataChecklist(rowData);
    setEditDia(true);
  };

  const handleDelete = (rowData: any) => {
    setCheckList(rowData);
    setDelDia(true);
  };
  const handleClone = async (rowData: any) => {
    // setSelectedCloneDataChecklist(rowData);
    await copyChecklistMutation({ variables: { copyChecklistInput: { id: rowData.id } } })
      .then((res) => {
        if (res?.errors) {
          throw res.errors;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Check List Cloned"),
          life: 3000,
        });
        setDelDia(false);
        checkListRefetch();
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
    // setCloneDia(true);
    // cloneComponent();
    // console.log("-*0*-09*3204*234*2*034*23004*2034*0234*234*2304*203420*4", selectedCloneDataChecklist?.id);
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

    setSelectedColumn("");

    checkListRefetch();
  };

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
    return checkListLoading === true ? "Loading..." : counts;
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

    setSelectedColumn(e.field);

    refColumnSearchField.current = e.field + "_" + searchType;

    checkListRefetch();
  };
  // filter templates
  const filterApplyTemplate = (options: any) => {
    return (
      <Button
        id="ApplyBtn"
        type="button"
        icon="pi pi-check"
        label={t("Apply")}
        onClick={options.filterApplyCallback}
        className="p-button-sm"
      />
    );
  };

  const filterClearTemplate = (options: any) => {
    return (
      <Button
        id="ClearBtn"
        type="button"
        icon="pi pi-times"
        label={t("Clear")}
        onClick={() => options.filterClearCallback()}
        className="p-button-text"
      />
    );
  };

  const tagTemplate = (rowData: any) => {
    return <span>{rowData.tag.toString()}</span>;
  };

  const columnComponents = selectedColumns?.map((col: any) => {
    return (
      <Column
        key={col.field}
        field={col.field}
        header={col.header}
        filter
        filterField={col.field}
        filterMatchModeOptions={matchModes}
        onFilterApplyClick={onFilterApplyClick}
        onFilterClear={handleReset}
        showFilterOperator={false}
        filterPlaceholder={t("Search")}
        filterClear={filterClearTemplate}
        filterApply={filterApplyTemplate}
        showAddButton={false}
        body={col.field === "tag" ? tagTemplate : null}
      />
    );
  });

  const deleteComponent = async () => {
    let deleteItems: any = {};

    deleteItems = {
      deleteCheckListInput: {
        id: checkList.id.toString(),
      },
    };

    deleteCheckListMutation({ variables: deleteItems })
      .then((res) => {
        if (res?.errors) {
          throw res.errors;
        }
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Check List Deleted"),
          life: 3000,
        });
        setDelDia(false);
        checkListRefetch();
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
        });
      });
  };

  const deleteMultipleComponents = async () => {
    await ComponentService.multipleDelete(selectedDataIDs)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Selected Components Deleted"),
          life: 3000,
        });
        setDelAllDia(false);
        setCheckList(emptyCheckList);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setDelAllDia(false);
        setCheckList(emptyCheckList);
      });
    setSelectedDataIDs([]);
    setSelectedData(null);
  };

  const validityStatusColumnBody = (rowData: any) => {
    return (
      <>
        <span>{moment(rowData?.validityStatus).format("DD.MM.YYYY")}</span>
      </>
    );
  };

  const timeTypeBody = (rowData: any) => {
    return (
      <>
        {rowData?.timeType === "hour" ? <span>{t("Hour")}</span> : null}
        {rowData?.timeType === "day" ? <span>{t("Day")}</span> : null}
      </>
    );
  };

  const checklistTypeFilterTemplate = (options: any) => {
    return (
      <Dropdown
        value={options.value}
        options={checklistTypes}
        onChange={(e) => options.filterApplyCallback(e.value)}
        optionLabel="name"
        placeholder={t("Select")}
        className="p-column-filter"
        showClear
        style={{ minWidth: "12rem" }}
        emptyMessage={t("No Data Found")}
      />
    );
  };

  const timeTypeFilterTemplate = (options: any) => {
    return (
      <Dropdown
        value={options.value}
        options={timeTypes}
        onChange={(e) => options.filterApplyCallback(e.value)}
        optionLabel="name"
        placeholder={t("Select")}
        className="p-column-filter"
        showClear
        style={{ minWidth: "12rem" }}
        emptyMessage={t("No Data Found")}
      />
    );
  };

  const columnFilter = (filter: any) => {
    setSelectedColumn(filter?.field);
    setColumnSearchKey(filter?.constraints?.constraints?.[0]?.value);
    refColumnSearchField.current = filter?.field + "_" + "CONTAINS";
  };

  return (
    <>
      <SignumToolbar addTitle={t("Add Check List")} fieldString={t("Component")} handleAdd={() => setAddDia(true)} />
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <CheckListSearchPanel
              filters={searchFilters}
              setFilters={setSearchFilters}
              onApply={() => {
                setLazyParams((prev) => ({ ...prev, first: 0, page: 0 }));
                checkListRefetch();
              }}
              onClear={() => {
                setSearchFilters({
                  validityDateRange: null,
                  estimatedTime: null,
                  checklistType: null,
                });
                setLazyParams((prev) => ({ ...prev, first: 0, page: 0 }));
                checkListRefetch();
              }}
              checklistTypeOptions={checklistTypes}
              defaultChecklistType={checkListType ?? null}
            />
            <CheckListAdvanceSearch
              handleGlobalReset={handleReset}
              setSearchKey={setSearchKey}
              visible={advancedSearchVisible}
              setVisible={setAdvancedSearchVisible}
            />
            <SignumDataTable
              value={memorizedCheklistData}
              rows={lazyParams.rows}
              tableHeader={t("Check List")}
              handleReset={handleReset}
              loading={checkListLoading}
              ref={dtRef}
              onSort={onSort}
              onPage={onPage}
              first={lazyParams.first}
              totalRecords={checkListData?.checkListMains[0]?.parentOfCheckListAggregate?.count}
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder}
              selection={selectedData}
              onSelectionChange={(e: any) => {
                setSelectedData(e.value);
                setSelectedDataIDs(e.value.map((item: any) => item.id));
              }}
              filterMatchModeOptions={matchModes}
              onFilterApplyClick={onFilterApplyClick}
              onFilterClear={handleReset}
              currentPageReportTemplate={countTemplate()}
              onColumnToggle={onColumnToggle}
              selectedColumns={selectedColumns}
              sortable={true}
              handleColumnSelect={() => setColumnShowDia(true)}
              handleDelete={handleDelete}
              handleDeleteAll={() => {
                setDelAllDia(true);
              }}
              handleEdit={handleEdit}
              handleClone={handleClone}
              tagTemplate={tagTemplate}
              isMoreColumnShow={false}
              isSelectionBoxPassive={true}
            >
              {SignumColumn("name", t("Name"), "name", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("description", t("Description"), "description", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("validityStatus", t("Validity Date"), "validityStatus", {
                body: validityStatusColumnBody,
                isFilter: false,
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("estimatedTime", t("Estimated Time"), "estimatedTime", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}

              {SignumColumn("timeType", t("Time Type"), "timeType", {
                onFilterApplyClick: columnFilter,
                onFilterClear: handleReset,
                isFilter: true,
                sortable: true,
                body: timeTypeBody,
                filterElement: timeTypeFilterTemplate,
                dataType: "boolean",
              })}
              {SignumColumn("versionNo", t("Version No"), "versionNo", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {SignumColumn("checklistType", t("Checklist Type"), "checklistType", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick: columnFilter,
                onFilterClear: handleReset,
                isFilter: true,
                sortable: false,
                filterElement: checklistTypeFilterTemplate,
                dataType: "boolean",
              })}

              {columnComponents}
            </SignumDataTable>
          </div>

          <Dialog
            id="MoreColumnsDialog"
            header={t("More Columns")}
            visible={columnShowDia}
            style={{ width: "35%", height: "20%" }}
            onHide={() => {
              setColumnShowDia(false);
            }}
            blockScroll
          >
            <MultiSelect
              id="HeaderMultiSelect"
              value={selectedColumns}
              options={columns}
              optionLabel="header"
              onChange={onColumnToggle}
              placeholder={t("Select Column")}
              style={{ width: "100%" }}
            />
          </Dialog>

          <SignumDeleteDialog
            delDia={delDia}
            setDelDia={setDelDia}
            handleDeleteItem={deleteComponent}
            itemName={checkList?.name}
            delAllDia={delAllDia}
            setDelAllDia={setDelAllDia}
            handleDeleteMultipleItems={deleteMultipleComponents}
            loading={checkListLoading}
          />

          {(addDia === true || editDia === true || cloneDia === true) && (
            <CreateCheckListForm
              submitted={submitted}
              setSubmitted={setSubmitted}
              addDia={addDia}
              setAddDia={setAddDia}
              editDia={editDia}
              setEditDia={setEditDia}
              cloneDia={cloneDia}
              setCloneDia={setCloneDia}
              checkListRefetch={checkListRefetch}
              selectedUpdateChecklist={selectedUpdateChecklist}
              setSelectedUpdateDataChecklist={setSelectedUpdateDataChecklist}
              setSelectedCloneDataChecklist={setSelectedCloneDataChecklist}
              selectedCloneDataChecklist={selectedCloneDataChecklist}
            />
          )}
        </div>
      </div>
    </>
  );
});
