import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { confirmDialog } from "primereact/confirmdialog";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { SignumDeleteDialog } from "../../../components/SignumComponents";
import { SignumColumn, SignumDataTable } from "../../../components/SignumComponents/SignumDataTable";
import { useDeleteRegulationMutation } from "../../../graphql/mutations/workorder/checklist.mutation.hooks";
import { useHasRegulationsQuery } from "../../../graphql/queries/workorder/checklist.queries.general.hooks";
import useToast from "../../../hooks/useToast";
import ComponentService from "../../../services/components";
import OHSMessageForm from "../forms/OHSMessageForm";

interface Node {
  id: string;
  totalTime: string;
  description: string;
  name: string;
  tag: string[];
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  children: Node[];
  createdBy: string;
  createdDate: string;
  selectedUpdateChecklist: any;
}

interface IColumn {
  field: string;
  header: string;
}

interface Params {
  newItems: any;
  setNewItems: React.Dispatch<React.SetStateAction<any[]>>;
  selectedUpdateChecklist: any;
  OHSMessages: any;
  setOHSMessages: React.Dispatch<React.SetStateAction<any[]>>;
  setOHSMessagesLength: React.Dispatch<React.SetStateAction<number>>;
  addDiaOHSMessageForm: boolean;
  setAddDiaOHSMessageForm: React.Dispatch<React.SetStateAction<boolean>>;
  editDiaOHSMessageForm: boolean;
  setEditDiaOHSMessageForm: React.Dispatch<React.SetStateAction<boolean>>;
}

export const OHSTable = forwardRef(
  (
    {
      newItems,
      setNewItems,
      selectedUpdateChecklist,
      OHSMessages,
      setOHSMessages,
      setOHSMessagesLength,
      addDiaOHSMessageForm,
      setAddDiaOHSMessageForm,
      editDiaOHSMessageForm,
      setEditDiaOHSMessageForm,
    }: Params,
    ref: React.Ref<any>,
  ) => {
    let emptyCheckList = {
      id: "",
      totalTime: "",
      description: "",
      name: "",
      tag: [],
    };

    const { t } = useTranslation(["common"]);
    const [searchKey, setSearchKey] = useState("");
    const [selectedColumn, setSelectedColumn] = useState<string>("");
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      orderByColumn: ["name"],
      sortField: null || undefined,
      sortOrder: 1,
      filters: {},
    });

    const columns = [{ field: "serialNo", header: t("Serial No") }];
    const { toast } = useToast();
    const [searchType, setSearchType] = useState<string>("");
    const [checkList, setCheckList] = useState(emptyCheckList);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const dtRef = useRef<any>(null);
    const [selectedData, setSelectedData] = useState(null);
    const [selectedDataIDs, setSelectedDataIDs] = useState([]);
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [delAllDia, setDelAllDia] = useState<boolean>(false);
    const [deleteButton, setDeleteButton] = useState<boolean>(false);
    const [selectedUpdateOHSMessage, setSelectedUpdateOHSMessage] = useState<any>();

    let refColumnSearchField: any = useRef("name_CONTAINS");

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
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

    const {
      data: checklistRegulationData,
      loading: checklistRegulationLoading,
      refetch: checklistRegulationRefetch,
    } = useHasRegulationsQuery({
      notifyOnNetworkStatusChange: true,
      variables: {
        where: {
          id: +selectedUpdateChecklist?.id,
        },
        hasRegulationsWhere2: {
          isDeleted: false,
        },
      },
    });

    const [deleteRegulationMutation, {}] = useDeleteRegulationMutation();

    const newOHSMessageData = (res: any) => {
      let OHSMessage: any = [];
      res?.checkListMains?.map((message: any) => {
        message?.parentOfCheckList?.map((parent: any) => {
          parent?.hasRegulations?.map((regulation: any) => {
            OHSMessage.push(regulation);
          });
        });
      });
      setOHSMessagesLength(OHSMessage.length);
      return OHSMessage;
    };

    const memorizedOHSMessages = useMemo(
      () => [...newOHSMessageData(checklistRegulationData), ...OHSMessages],
      [checklistRegulationData, searchKey, OHSMessages],
    );

    useEffect(() => {
      checklistRegulationRefetch();
    }, []);

    const handleEdit = (rowData: any) => {
      setSelectedUpdateOHSMessage(rowData);
      setEditDiaOHSMessageForm(true);
    };

    const handleDelete = (rowData: any) => {
      if (rowData?.id) {
        const accept = () => {
          let deleteItems: any = {};

          deleteItems = {
            deleteRegulationInput: {
              id: rowData.id.toString(),
            },
          };

          deleteRegulationMutation({ variables: deleteItems })
            .then((res) => {
              checklistRegulationRefetch();
              if (res?.errors) {
                throw res.errors;
              }
              toast?.current?.show({
                severity: "success",
                summary: t("Successful"),
                detail: t("OHS Message Deleted"),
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
        confirmDialog({
          message: t("Are you sure you want to delete this OHS Message?"),
          header: t("Confirm"),
          icon: "pi pi-exclamation-triangle",
          accept,
        });
      }
      if (rowData?.updateKey) {
        let tempNewItems = newItems.filter((item: any) => item.updateKey !== rowData.updateKey);
        setOHSMessages(tempNewItems);
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("OHS Message Deleted"),
          life: 3000,
        });
      }
    };

    const handleReset = async () => {
      if (dtRef.current !== null) {
        dtRef.current.reset();
      }

      setSearchKey("");

      setLazyParams({
        first: 0,
        rows: 10,
        page: 0,
        sortField: null || undefined,
        sortOrder: 1,
        filters: {},
        orderByColumn: ["name"],
      });

      setSelectedColumn("");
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
      return checklistRegulationLoading === true ? "Loading..." : counts;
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
        searchType = "CONTAINS";
      }

      setSelectedColumn(e.field);
      setSearchType(searchType);

      refColumnSearchField = e.field + "_" + searchType;
    };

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
          id: checkList.id,
        },
      };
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

    return (
      <>
        <div className="grid crud-demo mt-2" id="ComponentGrid">
          <div className="col-12" id="ComponentColumn">
            <div id="ComponentCard">
              {/* <ComponentAdvanceSearch
                setData={setChecklistsData}
                setComponentCounts={setCheckListCounts}
                setLoadingCount={setLoadingCount}
                setIsSortable={setIsSortable}
                setLazyParamsMain={setLazyParams}
                getComponents={handleGetCheckLists}
                sortable={sortable}
                searchKey={searchKey}
                setSearchKey={setSearchKey}
                advancedSearchKey={advancedSearchKey}
                setAdvancedSearchKey={setAdvancedSearchKey}
              /> */}

              <SignumDataTable
                value={memorizedOHSMessages}
                rows={lazyParams.rows}
                tableHeader={t("Check List")}
                handleReset={handleReset}
                loading={selectedUpdateChecklist === null ? false : checklistRegulationLoading}
                ref={dtRef}
                onSort={onSort}
                onPage={onPage}
                first={lazyParams.first}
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
                // isDeleteActive={deleteButton}
                handleEdit={handleEdit}
                tagTemplate={tagTemplate}
                isMoreColumnShow={false}
                paginator={false}
                isSelectionBoxPassive={true}
                selectionMode={undefined}
              >
                {SignumColumn("name", t("Name"), "name", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  isFilter: false,
                })}
                {SignumColumn("description", t("OHS Message"), "description", {
                  filterMatchModeOptions: matchModes,
                  onFilterApplyClick,
                  onFilterClear: handleReset,
                  isFilter: false,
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
              loading={checklistRegulationLoading}
            />

            {editDiaOHSMessageForm === true && (
              <OHSMessageForm
                addDiaOHSMessageForm={addDiaOHSMessageForm}
                setAddDiaOHSMessageForm={setAddDiaOHSMessageForm}
                editDiaOHSMessageForm={editDiaOHSMessageForm}
                setEditDiaOHSMessageForm={setEditDiaOHSMessageForm}
                setOHSMessages={setOHSMessages}
                selectedUpdateOHSMessage={selectedUpdateOHSMessage}
                OHSMessages={OHSMessages}
                checklistRegulationRefetch={checklistRegulationRefetch}
              />
            )}
          </div>
        </div>
      </>
    );
  },
);
