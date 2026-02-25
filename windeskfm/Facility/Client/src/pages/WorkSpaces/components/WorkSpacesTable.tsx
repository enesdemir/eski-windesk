import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { createSearchParams, useNavigate } from "react-router-dom";
import { useAppSelector } from "../../../app/hook";
import { useAppDispatch } from "../../../app/hook";
import { SignumDeleteDialog, SignumToolbar } from "../../../components/SignumComponents";
import { SignumColumn, SignumDataTable } from "../../../components/SignumComponents/SignumDataTable";
import { setDefaultWorkSpaceByRedux } from "../../../features/defaultWorkSpace/defaultWorkSpaceSlice";
import { setPinnedWorkSpacesRedux } from "../../../features/pinnedWorkSpaces/pinnedWorkSpacesSlice";
import useSelectWorkSpace from "../../../hooks/useSelectWorkSpace";
import useToast from "../../../hooks/useToast";
import WorkSpaceService from "../../../services/workspace";
import { TypeExport } from "../WorkOrder/components/TypeExport";
import { TypeImport } from "../WorkOrder/components/TypeImport";
import WorkSpaceAddForm from "../forms/WorkSpaceAddForm";
import WorkSpaceEditForm from "../forms/WorkSpaceEditForm";
import WorkSpaceTemplate from "../forms/WorkSpaceTemplate";
import { useWorkSpacesByUserIdQuery } from "../../../graphql/queries/workorder/workSpaces.queries.general.hooks";
import { WareHouseAdvanceSearch } from "../../Warehouse/components/WareHouseAdvanceSearch";

interface Node {
  id: string;
  category: string;
  categoryInfo: {
    identifier: string;
    label: [];
  };
  name: string;
  nodeType: string;
  nodeTypeInfo: {
    identifier: string;
    label: [];
  };
  owner: string;
  tag: string[];

  className?: string;
  canDelete: boolean;
  isActive: boolean;
  isDeleted: boolean;
  key: string;
  realm?: string;
  children: Node[];
  icon: string;
  _type: string;
}
interface IColumn {
  field: string;
  header: string;
}

interface Params {
  setSelectedTypes?: any;
  children?: any;
  isToolbarActive?: boolean;
}

export const WorkSpacesTable = React.forwardRef(({ children }: Params, ref: React.Ref<any>) => {
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: "name" || undefined,
    sortOrder: 1,
    filters: {},
  });

  let emptyWorkSpace = {
    id: "",
    category: "",
    categoryInfo: {
      identifier: "",
      label: [],
    },
    name: "",
    nodeType: "",
    nodeTypeInfo: {
      identifier: "",
      label: [],
    },
    owner: "",
    tag: [],
    children: [],
  };

  const columns: any = [
    // { field: 'username', header: 'User Name' },
  ];

  const { t } = useTranslation(["common"]);
  const { toast } = useToast();
  const [workSpacesData, setWorkSpacesData] = useState<Node[]>([]);
  const [rootData, setRootData] = useState<{ label: string[]; identifier: string }>({
    label: [],
    identifier: "",
  });
  const [allTypesData, setAllTypesData] = useState<Node[]>([]);
  const [isUpdate, setIsUpdate] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [selectedNodeKey, setSelectedNodeKey] = useState<any>("");
  const [selectedNodeId, setSelectedNodeId] = useState<any>("");
  const [workSpace, setWorkSpace] = useState(emptyWorkSpace);
  const [delDia, setDelDia] = useState<boolean>(false);
  const [isSortable, setIsSortable] = useState<boolean>(true);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState<boolean>(false);
  // const [data, setData] = useState<Node[]>([]);
  const dtRef = useRef<any>(null);
  const [selectedData, setSelectedData] = useState(null);
  const [loadingCount, setLoadingCount] = useState<boolean>(false); //will be added
  const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
  const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
  const [submitted, setSubmitted] = useState(false);
  const [addDia, setAddDia] = useState(false);
  const [importDia, setImportDia] = useState(false);
  const [exportDia, setExportDia] = useState(false);
  const [addTemplateDia, setAddTemplateDia] = useState(false);
  const [workSpaceAddFormDia, setWorkSpaceAddFormDia] = useState(false);
  const [handleEditData, setHandleEditData] = useState();
  // const [defaultWorkSpace, setDefaultWorkSpace] = useState<any>();
  const [pinnedWorkSpaces, setPinnedWorkSpaces] = useState<any>();
  const auth = useAppSelector((state) => state.auth);
  const [userId, setUserId] = useState(auth.auth.id);
  const { selectWorkSpace } = useSelectWorkSpace();
  const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);
  const { items: defaultWorkSpace } = useAppSelector((state) => state.defaultWorkSpace);
  const [defaultLoading, setDefaultLoading] = useState(false);
  const [columnSearchKey, setColumnSearchKey] = useState<string>("");
  const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const dispatch = useAppDispatch();
  const [selectSearchType, setselectSearchType] = useState<string>("MATCHES");
  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

  const navigate = useNavigate();

  useEffect(() => {
    setSelectedColumns([]);
  }, []);

  let refColumnSearchField: any = useRef("name_CONTAINS");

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
    data: workspacesByUserId,
    loading: workspacesByUserLoading,
    error,
    refetch: workspacesRefetch,
  } = useWorkSpacesByUserIdQuery({
    variables: {
      workSpacesWhere2: {
        isDeleted: false,
        OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
        hasMemberUsers_SOME: {
          referenceId: auth.auth.id,
        },
      },
      options: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        sort: [
          {
            [`${lazyParams.sortField}`]: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          },
        ],
      },
      where: {
        isDeleted: false,
        hasMemberUsers_SOME: {
          referenceId: auth.auth.id,
        },
      },
    },
  });

  const workspacesList = (res: any) => {
    if (!res?.workSpaces.length) return [];
    let wsData = res?.workSpaces;
    return wsData;
  };

  const workspacesTotalCount = (res: any) => {
    if (!res?.workSpacesAggregate.count) return "";
    let wsTotalCount = res?.workSpacesAggregate.count;
    return wsTotalCount;
  };

  const memorizedWorkspacesData = useMemo(() => workspacesList(workspacesByUserId), [workspacesByUserId]);

  const memorizedWorkspaceTotalCount = useMemo(() => workspacesTotalCount(workspacesByUserId), [workspacesByUserId]);

  const getDefaultWorkSpace = () => {
    setDefaultLoading(true);
    WorkSpaceService.getDefaultWorkSpaceOfUser(userId)
      .then((res) => {
        // setDefaultWorkSpace(res.data);
        setDefaultLoading(false);
        dispatch(setDefaultWorkSpaceByRedux(res.data));
        workspacesRefetch();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });

    WorkSpaceService.getPinnedWorkSpaceOfUser(userId)
      .then((res) => {
        setPinnedWorkSpaces(res.data);
        dispatch(setPinnedWorkSpacesRedux(res.data));
        workspacesRefetch();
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

  // const getWorkSpaces = () => {
  //   if (searchKey === "" && selectedColumn === "") {
  //     if (!isClear) {
  //       setLoading(true);
  //     }
  //     setLoadingCount(true);
  //     WorkSpaceService.findAllWorkSpaces({
  //       page: lazyParams.page + 1,
  //       limit: lazyParams.rows,
  //       orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
  //       orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
  //     })
  //       .then((res) => {
  //         dispatch(setWorkSpaceOptions(res.data));

  //         setWorkSpacesData(res.data.children);
  //         setWorkSpaceCounts(res.data.totalCount);
  //         setLoading(false);
  //         setLoadingCount(false);
  //         setRootData({
  //           label: res.data._type,
  //           identifier: res.data.id,
  //         });

  //         WorkSpaceService.getDefaultWorkSpaceOfUser(userId)
  //           .then((res) => {
  //             // setDefaultWorkSpace(res.data);
  //             dispatch(setDefaultWorkSpaceByRedux(res.data));
  //           })
  //           .catch((err) => {
  //             toast?.current?.show({
  //               severity: "error",
  //               summary: t("Error"),
  //               detail: err.response ? err.response.data.message : err.message,
  //               life: 3000,
  //             });
  //           });

  //         WorkSpaceService.getPinnedWorkSpaceOfUser(userId)
  //           .then((res) => {
  //             setPinnedWorkSpaces(res.data);
  //             dispatch(setPinnedWorkSpacesRedux(res.data));
  //           })
  //           .catch((err) => {
  //             toast?.current?.show({
  //               severity: "error",
  //               summary: t("Error"),
  //               detail: err.response ? err.response.data.message : err.message,
  //               life: 3000,
  //             });
  //           });
  //       })
  //       .catch((err) => {
  //         // toast?.current?.show({
  //         //     severity: "error",
  //         //     summary: t("Error"),
  //         //     detail: err.response ? err.response.data.message : err.message,
  //         //     life: 3000,
  //         // });
  //         setLoading(false);
  //       });
  //   } else if (searchKey === "" && selectedColumn !== "") {
  //     setLoadingCount(true);
  //     setIsSortable(false);
  //     setLoading(true);

  //     TypesService.findSearchByColumnOrder({
  //       page: lazyParams.page + 1,
  //       limit: lazyParams.rows,
  //       orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
  //       orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
  //       searchColumn: selectedColumn,
  //       searchString: columnSearchKey,
  //       searchType: searchType,
  //       searchedStringTotalCount: workSpaceCounts,
  //     })
  //       .then((response) => {
  //         // setData(response.data.children);
  //         setWorkSpacesData(response.data.children);
  //         setLoading(false);
  //         setLoadingCount(false);
  //       })
  //       .catch((err) => {
  //         toast?.current?.show({
  //           severity: "error",
  //           summary: t("Error"),
  //           detail: err.response ? err.response.data.message : err.message,
  //           life: 3000,
  //         });
  //         setLoading(false);
  //       });
  //   } else {
  //     setLoadingCount(true);
  //     setIsSortable(false);
  //     setLoading(true);

  //     TypesService.findSearchOrder({
  //       page: lazyParams.page + 1,
  //       limit: lazyParams.rows,
  //       orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
  //       orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
  //       searchString: searchKey,
  //       searchedStringTotalCount: workSpaceCounts,
  //     })
  //       .then((response) => {
  //         // setData(response.data.children);
  //         setWorkSpacesData(response.data.children);
  //         setLoading(false);
  //         setLoadingCount(false);
  //       })
  //       .catch((err) => {
  //         toast?.current?.show({
  //           severity: "error",
  //           summary: t("Error"),
  //           detail: err.response ? err.response.data.message : err.message,
  //           life: 3000,
  //         });
  //         setLoading(false);
  //       });
  //   }
  // };

  const handleEdit = (rowData: any) => {
    setIsUpdate(true);
    setEditDia(true);
    setSelectedNodeKey(rowData.key);
    setSelectedNodeId(rowData.id);
    setHandleEditData(rowData);
  };

  const handleDelete = (rowData: any) => {
    setWorkSpace(rowData);
    setDelDia(true);
  };

  const handleReset = async () => {
    if (dtRef.current !== null) {
      dtRef.current.reset();
    }

    setSearchKey("");
    setColumnSearchKey("");
    setLoading(true);
    setLoadingCount(true);
    WorkSpaceService.findAllWorkSpaces({
      page: lazyParams.page + 1,
      limit: lazyParams.rows,
      orderBy: lazyParams.sortOrder === 1 && !addDia ? "ASC" : "DESC",
      orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : addDia ? ["createdAt"] : ["name"],
    })
      .then((res) => {
        setWorkSpacesData(res.data.children);
        setLoading(false);
        setLoadingCount(false);
        setRootData({
          label: res.data._type,
          identifier: res.data.id,
        });
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setLoading(false);
      });
  };
  useEffect(() => {}, [lazyParams]);
  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const countTemplate = () => {
    const typesString = t("Showing {first} to {last} of {totalRecords} records");
    return loadingCount === true ? "Loading..." : typesString;
  };

  const onColumnToggle = (event: any) => {
    let selectedColumns = event.value;
    let orderedSelectedColumns = columns.filter((col: any) =>
      selectedColumns.some((sCol: { field: string }) => sCol.field === col.field),
    );
    setSelectedColumns(orderedSelectedColumns);
  };

  const filterApplyTemplate = (options: any) => {
    return (
      <Button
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
        type="button"
        icon="pi pi-times"
        label={t("Clear")}
        onClick={() => options.filterClearCallback()}
        className="p-button-text"
      />
    );
  };

  const columnComponents = selectedColumns?.map((col: any, key: any) => {
    col.field = col.field.toString();

    return (
      <Column
        key={col.field}
        field={col?.field || ""}
        header={col.header}
        filter
        filterField={col?.field}
        sortable={isSortable}
        filterMatchModeOptions={matchModes}
        // onFilterApplyClick={onFilterApplyClick}
        onFilterClear={handleReset}
        showFilterOperator={false}
        filterPlaceholder={t("Search")}
        filterClear={filterClearTemplate}
        filterApply={filterApplyTemplate}
        showAddButton={false}
      />
    );
  });
  const deleteWorkspace = async () => {
    setLoading(true);
    await WorkSpaceService.removeWorkSpace(workSpace.id)
      .then((response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("Work Space Deleted"),
          life: 3000,
        });
        setDelDia(false);
        setWorkSpace(emptyWorkSpace);
        setLoading(false);
        workspacesRefetch();
      })
      .catch((err) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
        setDelDia(false);
        setWorkSpace(emptyWorkSpace);
        setLoading(false);
      });
  };

  // const selectWorkSpace = (workSpaceId: string) => {
  //   WorkSpaceService.getWorkSpaceWithChildren(workSpaceId)
  //     .then((response) => {
  //       let data = response.data.root;
  //       fixNodes([data]);
  //       dispatch(setWorkSpaceTree(data));
  //       localStorage.setItem("selectedWorkSpaceId", JSON.stringify(workSpaceId));
  //     })
  //     .catch((err) => {
  //       toast?.current?.show({
  //         severity: "error",
  //         summary: t("Error"),
  //         detail: err.response ? err.response.data.message : err.message,
  //         life: 3000,
  //       });
  //     });
  // };

  const selectTemplate = (rowData: any) => {
    return (
      <React.Fragment>
        <Button
          icon="pi pi-sign-in"
          className="p-button-text p-button-info p-button-lg"
          onClick={() => {
            navigate({
              pathname: `${rowData.id}`,
              search: createSearchParams({
                id: rowData.id,
                name: rowData.name,
                type: "WorkSpace",
                wsId: rowData.id,
                wsKey: rowData.key,
              }).toString(),
            });
            selectWorkSpace(rowData.id);
          }}
        />
      </React.Fragment>
    );
  };

  const defaultTemplate = (rowData: any) => {
    return (
      <React.Fragment>
        {rowData.id === defaultWorkSpace?.id ? (
          <Button
            icon="pi pi-thumbs-up-fill"
            className="p-button-text p-button-info p-button-lg"
            onClick={() => {
              WorkSpaceService.deleteDefaultWorkSpace(rowData.id, userId)
                .then((res) => {
                  // setDefaultWorkSpace("");
                  dispatch(setDefaultWorkSpaceByRedux(res.data));
                })
                .catch((err) => {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000,
                  });
                });
            }}
          />
        ) : (
          <Button
            icon="pi pi-thumbs-up"
            className="p-button-text p-button-info p-button-lg"
            onClick={() => {
              WorkSpaceService.addDefaultWorkSpace(rowData.id, userId)
                .then((res) => {
                  // getWorkSpaces();
                  getDefaultWorkSpace();
                })
                .catch((err) => {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000,
                  });
                });
            }}
          />
        )}
      </React.Fragment>
    );
  };

  const pinTemplate = (rowData: any) => {
    return (
      <React.Fragment>
        {pinnedWorkSpaces?.length > 0 ? (
          pinnedWorkSpaces?.filter((workSpace: any) => {
            return workSpace.id === rowData.id;
          }).length > 0 ? (
            <Button
              icon="pi pi-bookmark-fill"
              className="p-button-text p-button-info p-button-lg"
              onClick={() => {
                WorkSpaceService.deletePinnedWorkSpace(rowData.id, userId)
                  .then((res) => {
                    // getWorkSpaces();
                    getDefaultWorkSpace();
                  })
                  .catch((err) => {
                    toast?.current?.show({
                      severity: "error",
                      summary: t("Error"),
                      detail: err.response ? err.response.data.message : err.message,
                      life: 3000,
                    });
                  });
              }}
            />
          ) : (
            <Button
              icon="pi pi-bookmark"
              className="p-button-text p-button-info p-button-lg"
              onClick={() => {
                WorkSpaceService.addPinnedWorkSpace(rowData.id, userId)
                  .then((res) => {
                    workspacesRefetch();
                  })
                  .catch((err) => {
                    toast?.current?.show({
                      severity: "error",
                      summary: t("Error"),
                      detail: err.response ? err.response.data.message : err.message,
                      life: 3000,
                    });
                  });
              }}
            />
          )
        ) : (
          <Button
            icon="pi pi-bookmark"
            className="p-button-text p-button-info p-button-lg"
            onClick={() => {
              WorkSpaceService.addPinnedWorkSpace(rowData.id, userId)
                .then((res) => {
                  workspacesRefetch();
                })
                .catch((err) => {
                  toast?.current?.show({
                    severity: "error",
                    summary: t("Error"),
                    detail: err.response ? err.response.data.message : err.message,
                    life: 3000,
                  });
                });
            }}
          />
        )}
      </React.Fragment>
    );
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

    // setSelectedColumn(e.field);

    refColumnSearchField.current = e.field + "_" + searchType;

    workspacesRefetch();
  };

  return (
    <>
      {addTemplateDia === true ? (
        <WorkSpaceTemplate setAddTemplateDia={setAddTemplateDia} setWorkSpaceAddFormDia={setWorkSpaceAddFormDia} />
      ) : null}

      {workSpaceAddFormDia === true ? (
        <WorkSpaceAddForm
          setWorkSpaceAddFormDia={setWorkSpaceAddFormDia}
          setLoading={setLoading}
          loading={loading}
          workspacesRefetch={workspacesRefetch}
        />
      ) : null}
      <SignumToolbar
        addTitle={t("Add Work Space")}
        fieldString="Work Space"
        handleAdd={() => {
          // setAddTemplateDia(true);
          setWorkSpaceAddFormDia(true);
        }}
        // handleImport={() => setImportDia(true)}
        // handleExport={() => {
        //   setExportDia(true);
        //   // allTypes();
        // }}
      />
      <div className="grid crud-demo">
        <div className="col-12">
          {/* <div className="card">
            <WorkSpaceAdvanceSearch
              rootData={rootData}
              setData={setWorkSpacesData}
              setItemCounts={setWorkSpaceCounts}
              setLoadingCount={setLoadingCount}
              setIsSortable={setIsSortable}
              // getItems={getWorkSpaces}
              handleGlobalReset={handleReset}
              lazyParams={lazyParams}
              visible={advancedSearchVisible}
              setVisible={setAdvancedSearchVisible}
            />
          </div> */}

          <div className="card">
            <WareHouseAdvanceSearch
              handleGlobalReset={handleReset}
              setSearchKey={setSearchKey}
              visible={advancedSearchVisible}
              setVisible={setAdvancedSearchVisible}
            />
            <SignumDataTable
              tableHeader={t("Work Space List")}
              value={memorizedWorkspacesData}
              rows={lazyParams.rows}
              // handleEdit={handleEdit}
              handleDelete={handleDelete}
              handleReset={handleReset}
              loading={defaultLoading}
              onPage={onPage}
              onSort={onSort}
              first={lazyParams.first}
              totalRecords={memorizedWorkspaceTotalCount}
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder}
              selection={selectedData}
              onSelectionChange={(e: any) => {
                setSelectedData(e.value);
                setSelectedNodeKey(e.value.map((item: any) => item.key));
              }}
              currentPageReportTemplate={countTemplate()}
              // onColumnToggle={onColumnToggle}
              selectedColumns={selectedColumns}
              handleColumnSelect={() => setColumnShowDia(true)}
              ref={dtRef}
              filterMatchModeOptions={matchModes}
              onFilterApplyClick={onFilterApplyClick}
              onFilterClear={handleReset}
              sortable={isSortable}
              rowsPerPageOptions={[10, 25, 50]}
              isMoreColumnShow={false}
              isSelectionBoxPassive={true}
            >
              {SignumColumn("select", t("Select"), "select", {
                // filterMatchModeOptions: matchModes,
                // onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: false,
                isFilter: false,
                body: selectTemplate,
                bodyStyle: { textAlign: "center", overflow: "visible" },
                style: { width: "3rem" },
              })}
              {SignumColumn("name", t("Name"), "name", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
              })}
              {/**   {SignumColumn("nodeType", t("Type"), "nodeType", {
                // filterMatchModeOptions: matchModes,
                // onFilterApplyClick,
                onFilterClear: handleReset,
                isFilter: false,
                sortable: true,
              })} */}

              {SignumColumn("default", t("Default"), "default", {
                onFilterClear: handleReset,
                sortable: false,
                isFilter: false,
                body: defaultTemplate,
                bodyStyle: { textAlign: "center", overflow: "visible" },
                style: { width: "3rem" },
              })}
              {/* {SignumColumn("pin", t("Pin"), "pin", {
                onFilterClear: handleReset,
                sortable: false,
                isFilter: false,
                body: pinTemplate,
                bodyStyle: { textAlign: "center", overflow: "visible" },
                style: { width: "3rem" },
              })} */}

              {children}

              {columnComponents}
            </SignumDataTable>
          </div>

          <div>
            <Dialog
              header={t("More Columns")}
              visible={columnShowDia}
              style={{ width: "20vw" }}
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
                style={{ width: "20em" }}
              />
            </Dialog>

            {workSpacesData && (
              <SignumDeleteDialog
                delDia={delDia}
                setDelDia={setDelDia}
                handleDeleteItem={deleteWorkspace}
                itemName={workSpace?.name}
                loading={loading}
                setLoading={setLoading}
              />
            )}

            <WorkSpaceEditForm
              submitted={submitted}
              setSubmitted={setSubmitted}
              selectedNodeKey={selectedNodeKey}
              selectedNodeId={selectedNodeId}
              editDia={editDia}
              setAddDia={setAddDia}
              setEditDia={setEditDia}
              isUpdate={isUpdate}
              setIsUpdate={setIsUpdate}
              addDia={addDia}
              handleEditData={handleEditData}
              workspacesRefetch={workspacesRefetch}
            />

            <TypeImport setImportDia={setImportDia} importDia={importDia} />

            <TypeExport
              typesData={allTypesData}
              setExportDia={setExportDia}
              exportDia={exportDia}
              setSubmitted={setSubmitted}
              submitted={submitted}
            />
          </div>
        </div>
      </div>
    </>
  );
});
