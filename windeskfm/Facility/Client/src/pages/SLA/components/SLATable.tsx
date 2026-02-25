import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { useAppSelector } from "../../../app/hook";
import { SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { SignumColumn, SignumDataTable } from "../../../components/SignumComponents/SignumDataTable";
import { useUpdateSlaMutation } from "../../../graphql/mutations/workorder/sla.mutation.hooks";
import { useParentOfSlasQuery } from "../../../graphql/queries/workorder/sla.queries.general.hooks";
import useToast from "../../../hooks/useToast";
import ComponentService from "../../../services/components";
import CreateSLAForm from "../forms/CreateSLAForm";
import EditSLAForm from "../forms/EditSLAForm";
import { ComponentExport } from "./ComponentExport";
import { ComponentImport } from "./ComponentImport";
import { SLAAdvanceSearch } from "./SLAAdvanceSearch";

interface ISLA {
  createdAt: string;
  description: string;
  canExtendTime: boolean;
  id: number;
  isActive: boolean;
  key: string;
  labels: string;
  name: string;
  tag: string[];
  workFlow: string;
  workSpace: string;
}

interface IColumn {
  field: string;
  header: string;
}

const SLATable = forwardRef(({}, ref: React.Ref<any>) => {
  let emptySLA = {
    id: "",
    canExtendTime: false,
    isActive: false,
    description: "",
    name: "",
    tag: [],
    workFlow: "",
    workSpace: "",
  };

  const { t } = useTranslation(["common"]);
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["name"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });

  const columns = [{ field: "serialNo", header: t("Serial No") }];
  const [addDia, setAddDia] = useState<boolean>(false);
  const [searchKey, setSearchKey] = useState("");
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  const { toast } = useToast();
  const [editDia, setEditDia] = useState<boolean>(false);
  const [sla, setSLA] = useState(emptySLA);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  const dtRef = useRef<any>(null);
  const [selectedData, setSelectedData] = useState(null);
  const [selectedDataIDs, setSelectedDataIDs] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
  const [delAllDia, setDelAllDia] = useState<boolean>(false);
  const [deleteButton, setDeleteButton] = useState<boolean>(false);
  const [selectedUpdateSLA, setSelectedUpdateSLA] = useState<ISLA>();
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);
  const auth = useAppSelector((state) => state.auth);
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const [selectSearchType, setselectSearchType] = useState<string>("MATCHES");
  let refColumnSearchField: any = useRef("name_CONTAINS");
  const language = useAppSelector((state) => state.language.language);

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
          {
            parentOfWorkFlow_SOME: {
              workFlowsParentOf_SOME: {
                workSpacesParentOf_SOME: {
                  name_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
                },
              },
            },
          },
          {
            parentOfWorkFlow_SOME: {
              name_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
            },
          },
        ];

  const {
    data: SLAData,
    loading: SLALoading,
    error: SLAError,
    refetch: SLARefetch,
  } = useParentOfSlasQuery({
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
        realm: auth.auth.realm,
      },
      parentOfSlasWhere2: {
        isDeleted: false,
        OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
      },
      parentOfSlasAggregateWhere2: {
        isDeleted: false,
        OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
      },
      // slaApproverConnectionWhere2: {
      //   edge: {
      //     isDeleted: false,
      //   },
      // },
      blockStatesConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      slaTypeConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      serviceConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      importanceLevelConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      hysClassConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      hdsClassConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      heClassConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      areaClassConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      keClassConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      kysClassConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      kdsClassConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
          language: language,
        },
      },
      penaltyEquationConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
  });

  const [updateSlaMutation, { data: SLAUpdateData, loading: SLAUpdateLoading, error: SLAUpdateError }] =
    useUpdateSlaMutation();

  const newSLAData = (res: any) => {
    if (!res?.slaMains?.[0]?.parentOfSlas.length) return [];
    let slas = res?.slaMains?.[0]?.parentOfSlas;
    slas = slas.map((sla: any) => {
      return {
        ...sla,
        workSpace: sla?.parentOfWorkFlow?.[0]?.workFlowsParentOf?.[0]?.workSpacesParentOf?.[0]?.name,
        workFlow: sla?.parentOfWorkFlow?.[0]?.name,
        slaApprover: sla?.slaApproverConnection?.edges?.map((item: any) => item.node),
      };
    });
    return slas;
  };

  const memorizedSLAData = useMemo(() => newSLAData(SLAData), [SLAData, searchKey]);

  const handleEdit = (rowData: any) => {
    setSelectedUpdateSLA(rowData);
    setEditDia(true);
  };

  const handleDelete = (rowData: any) => {
    setSLA(rowData);
    setDelDia(true);
  };

  const handleReset = async () => {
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

    SLARefetch();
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
    return SLALoading === true ? "Loading..." : counts;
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

    SLARefetch();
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
      updateSlaInput: {
        id: sla.id,
        isDeleted: true,
      },
    };

    updateSlaMutation({ variables: deleteItems })
      .then((res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("SLA Deleted"),
          life: 3000,
        });

        setDelDia(false);
        SLARefetch();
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
        setSLA(emptySLA);
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setDelAllDia(false);
        setSLA(emptySLA);
      });
    setSelectedDataIDs([]);
    setSelectedData(null);
  };

  const isActiveBody = (rowData: any) => {
    return (
      <>
        {rowData?.isActive === true ? <span>{t("Active")}</span> : null}
        {rowData?.isActive === false ? <span>{t("Passive")}</span> : null}
      </>
    );
  };

  return (
    <>
      <SignumToolbar addTitle={t("Add Check List")} fieldString={t("Component")} handleAdd={() => setAddDia(true)} />
      <div className="grid crud-demo" id="ComponentGrid">
        <div className="col-12" id="ComponentColumn">
          <div className="card" id="ComponentCard">
            <SLAAdvanceSearch
              handleGlobalReset={handleReset}
              setSearchKey={setSearchKey}
              visible={advancedSearchVisible}
              setVisible={setAdvancedSearchVisible}
            />
            <SignumDataTable
              value={memorizedSLAData}
              rows={lazyParams.rows}
              tableHeader={t("Check List")}
              handleReset={handleReset}
              loading={SLALoading}
              ref={dtRef}
              onSort={onSort}
              onPage={onPage}
              first={lazyParams.first}
              totalRecords={SLAData?.slaMains?.[0]?.parentOfSlasAggregate?.count}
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
              tagTemplate={tagTemplate}
              isMoreColumnShow={false}
            >
              {SignumColumn("name", t("Name"), "name", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}

              {SignumColumn("workSpace", t("Work Space"), "workSpace", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                isFilter: false,
                sortable: false,
              })}
              {SignumColumn("workFlow", t("Work Flow"), "workFlow", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                isFilter: false,
                sortable: false,
              })}
              {SignumColumn("isActive", t("Active"), "isActive", {
                isFilter: false,
                sortable: false,
                body: isActiveBody,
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
            itemName={sla?.name}
            delAllDia={delAllDia}
            setDelAllDia={setDelAllDia}
            handleDeleteMultipleItems={deleteMultipleComponents}
            loading={SLALoading}
          />

          {addDia === true && <CreateSLAForm addDia={addDia} setAddDia={setAddDia} SLARefetch={SLARefetch} />}

          {editDia === true && (
            <EditSLAForm
              editDia={editDia}
              setEditDia={setEditDia}
              SLARefetch={SLARefetch}
              selectedUpdateSLA={selectedUpdateSLA}
            />
          )}
        </div>
      </div>
    </>
  );
});

SLATable.displayName = "SLATable";
export default SLATable;
