import { FilterMatchMode } from "primereact/api";
import { Button } from "primereact/button";
import { Column } from "primereact/column";
import { Dialog } from "primereact/dialog";
import { MultiSelect } from "primereact/multiselect";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDeleteDialog, SignumToolbar } from "@/components/SignumComponents";
import { SignumColumn, SignumDataTable } from "@/components/SignumComponents/SignumDataTable";
import useToast from "@/hooks/useToast";
import WorkSpaceService from "@/services/workspace";
import DocumentForm from "../../forms/DocumentForm";
import { TypeExport } from "../TypeExport";
import { TypeImport } from "../TypeImport";
import { DocumentAdvanceSearch } from "./DocumentAdvanceSearch";
import {
  useFolderDocumentsQuery,
  useProjectDocumentsQuery,
  useWorkSpacesDocumentsQuery,
} from "@/graphql/queries/workorder/workSpaces.queries.general.hooks";
import { convertToLocalDateTimeFromUTC, convertToLocalDateTimeFromUTCObjectTime } from "@/utils/timezone.utils";

interface Node {
  id: string;
  name: string;
  description: string;
  url: string;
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

interface IProps {
  setSelectedTypes?: any;
  children?: any;
  selectedId?: any;
  selectedType?: any;
  selectedWorkspaceId: string;
  refresh?: boolean;
  setRefresh?: any;
  setRefreshImmediately?: any;
  setRefreshThisPage?: any;
}

export const DocumentsTable = React.forwardRef(
  ({ children, selectedId, selectedType, setRefreshThisPage }: IProps, ref: React.Ref<any>) => {
    const [lazyParams, setLazyParams] = useState({
      first: 0,
      rows: 10,
      page: 0,
      orderByColumn: ["createdAt"],
      sortField: "createdAt",
      sortOrder: 1,
      filters: {},
    });

    let emptyDocument = {
      id: "",
      name: "",
      description: "",
      url: "",
      tag: [],
      children: [],
      key: "",
      _type: "",
    };

    const columns: any = [
      // { field: 'username', header: 'User Name' },
    ];

    const { t } = useTranslation(["common"]);
    const { toast } = useToast();
    const [allTypesData, setAllTypesData] = useState<Node[]>([]);
    const [editDia, setEditDia] = useState<boolean>(false);
    const [document, setDocument] = useState(emptyDocument);
    const [delDia, setDelDia] = useState<boolean>(false);
    const [isSortable, setIsSortable] = useState<boolean>(true);
    const [searchKey, setSearchKey] = useState("");
    const dtRef = useRef<any>(null);
    const [selectedData, setSelectedData] = useState(null);
    const [selectedColumns, setSelectedColumns] = useState<IColumn[]>(columns);
    const [columnShowDia, setColumnShowDia] = useState<boolean>(false);
    const [columnSearchKey, setColumnSearchKey] = useState<string>("");
    const [submitted, setSubmitted] = useState(false);
    const [addDia, setAddDia] = useState(false);
    const [importDia, setImportDia] = useState(false);
    const [exportDia, setExportDia] = useState(false);
    const [handleEditData, setHandleEditData] = useState();
    const [advancedSearchVisible, setAdvancedSearchVisible] = useState<boolean>(false);
    const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const [selectSearchType, setselectSearchType] = useState<string>("MATCHES");
    let refColumnSearchField: any = useRef("name_CONTAINS");

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];

    useEffect(() => {
      setRefreshThisPage();
      setSelectedData(null);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedId, selectedType, lazyParams]);

    useEffect(() => {
      setSelectedColumns([]);
    }, []);

    const columnSearch =
      columnSearchKey === ""
        ? null
        : (selectSearchType == "MATCHES" ? { [`${refColumnSearchField.current}`]: `(?i).*${escapeRegExp(columnSearchKey)}.*`, } :
          { [`${refColumnSearchField.current}`]: columnSearchKey, });

    const generalSearch =
      searchKey === ""
        ? null
        : [
          {
            name_MATCHES: `(?i).*${escapeRegExp(searchKey)}.*`,
          },
        ];

    const {
      data: workspaceDocumentsData,
      loading: workspaceDocumentsLoading,
      error: workspaceDocumentsError,
      refetch: workspaceDocumentsRefetch,
    } = useWorkSpacesDocumentsQuery({
      variables: {
        where: {
          isDeleted: false,
          id: Number(selectedId),
        },
        documentsWhere2: {
          isDeleted: false,
          OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
        },
        documentsAggregateWhere2: {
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
      },
      skip: selectedType === "Folder" || selectedType === "Project",
    });

    const newWorkspacesDocumentsData = (res: any) => {
      if (!res?.workSpaces?.[0]?.documents?.length) return [];
      let wsDocuments = res?.workSpaces?.[0]?.documents;
      return wsDocuments;
    };

    const memorizedWorkspacesDocumentsData = useMemo(
      () => newWorkspacesDocumentsData(workspaceDocumentsData),
      [workspaceDocumentsData],
    );

    // Folder Documents

    const {
      data: folderDocumentsData,
      loading: folderDocumentsLoading,
      error: folderDocumentsError,
      refetch: folderDocumentsRefetch,
    } = useFolderDocumentsQuery({
      variables: {
        where: {
          isDeleted: false,
          id: Number(selectedId),
        },
        documentsWhere2: {
          isDeleted: false,
          OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
        },
        documentsConnectionWhere2: {
          node: {
            OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
          },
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
      },
      skip: selectedType === "WorkSpace" || selectedType === "Project",
    });

    const newFolderDocumentsData = (res: any) => {
      if (!res?.folders?.[0]?.documents?.length) return [];
      let folderDocuments = res?.folders?.[0]?.documents;
      return folderDocuments;
    };

    const memorizedFolderDocumentsData = useMemo(
      () => newFolderDocumentsData(folderDocumentsData),
      [folderDocumentsData],
    );

    // Project Documents

    const {
      data: projectDocumentsData,
      loading: projectDocumentsLoading,
      error: projectDocumentsError,
      refetch: projectDocumentsRefetch,
    } = useProjectDocumentsQuery({
      variables: {
        where: {
          isDeleted: false,
          id: Number(selectedId),
        },
        documentsWhere2: {
          isDeleted: false,
          OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
        },
        documentsConnectionWhere2: {
          node: {
            OR: [...(generalSearch ? generalSearch : []), ...(columnSearch ? [columnSearch] : [])],
          },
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
      },
      skip: selectedType === "WorkSpace" || selectedType === "Folder",
    });

    const newProjectDocumentsData = (res: any) => {
      if (!res?.projects?.[0]?.documents?.length) return [];
      let projectDocuments = res?.projects?.[0]?.documents;
      return projectDocuments;
    };

    const memorizedProjectDocumentsData = useMemo(
      () => newProjectDocumentsData(projectDocumentsData),
      [projectDocumentsData],
    );

    const handleEdit = (rowData: any) => {
      // setIsUpdate(true);
      setEditDia(true);
      // setSelectedNodeKey(rowData.key);
      // setSelectedNodeId(rowData.id);
      setHandleEditData(rowData);
    };

    const handleDelete = (rowData: any) => {
      setDocument(rowData);
      setDelDia(true);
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
        orderByColumn: ["createdAt"],
      });

      // setSelectedColumn("");

      selectedType === "Folder"
        ? folderDocumentsRefetch()
        : selectedType === "Project"
          ? projectDocumentsRefetch()
          : workspaceDocumentsRefetch();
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
      const typesString = t("Showing {first} to {last} of {totalRecords} records");
      return workspaceDocumentsLoading === true || folderDocumentsLoading || projectDocumentsLoading
        ? "Loading..."
        : typesString;
    };

    const onColumnToggle = (event: any) => {
      let selectedColumns = event.value;
      let orderedSelectedColumns = columns.filter((col: any) =>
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

      // setSelectedColumn(e.field);

      refColumnSearchField.current = e.field + "_" + searchType;

      selectedType === "Folder"
        ? folderDocumentsRefetch()
        : selectedType === "Project"
          ? projectDocumentsRefetch()
          : workspaceDocumentsRefetch();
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
          onFilterApplyClick={onFilterApplyClick}
          onFilterClear={handleReset}
          showFilterOperator={false}
          filterPlaceholder={t("Search")}
          filterClear={filterClearTemplate}
          filterApply={filterApplyTemplate}
          showAddButton={false}
        />
      );
    });
    const deleteType = () => {
      WorkSpaceService.removeDocument(document.id)
        .then((response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            detail: t("Document Deleted"),
            life: 3000,
          });
          setDelDia(false);
          setDocument(emptyDocument);
          selectedType === "Folder"
            ? folderDocumentsRefetch()
            : selectedType === "Project"
              ? projectDocumentsRefetch()
              : workspaceDocumentsRefetch();
        })
        .catch((err) => {
          toast?.current?.show({
            severity: "error",
            summary: t("Error"),
            detail: err.response ? err.response.data.message : err.message,
            life: 3000,
          });
          setDelDia(false);
          setDocument(emptyDocument);
        });
    };

    const documentTemplate = (rowData: any) => {
      return (
        <React.Fragment>
          <Button
            icon="pi pi-file"
            className="p-button-text p-button-info p-button-lg"
            onClick={() => {
              window.location.href = `${rowData.url}`;
            }}
            title={t("Download")}
          />
        </React.Fragment>
      );
    };

    const createdAtTemplate = (rowData: any) => {
      return (
        <span>
          {rowData?.createdAt
            ? convertToLocalDateTimeFromUTC(rowData?.createdAt, Intl.DateTimeFormat().resolvedOptions().timeZone)
            : "-"}
        </span>
      );
    };

    return (
      <>
        {addDia === true ? (
          <DocumentForm
            addDia={addDia}
            editDia={editDia}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            getDocuments={() => {
              selectedType === "Folder"
                ? folderDocumentsRefetch()
                : selectedType === "Project"
                  ? projectDocumentsRefetch()
                  : workspaceDocumentsRefetch();
            }}
            selectedFolderProjectId={selectedId}
            selectedFolderProjectType={selectedType}
            handleEditData={handleEditData}
          />
        ) : null}

        {editDia === true ? (
          <DocumentForm
            addDia={addDia}
            editDia={editDia}
            setAddDia={setAddDia}
            setEditDia={setEditDia}
            getDocuments={() => {
              selectedType === "Folder"
                ? folderDocumentsRefetch()
                : selectedType === "Project"
                  ? projectDocumentsRefetch()
                  : workspaceDocumentsRefetch();
            }}
            selectedFolderProjectId={selectedId}
            selectedFolderProjectType={selectedType}
            handleEditData={handleEditData}
          />
        ) : null}

        <SignumToolbar
          addTitle={t("Add Document")}
          handleAdd={() => {
            setAddDia(true);
          }}
        // handleImport={() => setImportDia(true)}
        // handleExport={() => {
        //   setExportDia(true);
        // }}
        />

        <div className="grid crud-demo">
          <div className="col-12">
            <DocumentAdvanceSearch
              handleGlobalReset={handleReset}
              setVisible={setAdvancedSearchVisible}
              visible={advancedSearchVisible}
              setSearchKey={setSearchKey}
            />
            <SignumDataTable
              tableHeader={t("Document List")}
              value={
                selectedType === "Folder"
                  ? memorizedFolderDocumentsData
                  : selectedType === "Project"
                    ? memorizedProjectDocumentsData
                    : memorizedWorkspacesDocumentsData
              }
              rows={lazyParams.rows}
              handleEdit={handleEdit}
              handleDelete={handleDelete}
              handleReset={handleReset}
              loading={workspaceDocumentsLoading || folderDocumentsLoading || projectDocumentsLoading}
              onPage={onPage}
              onSort={onSort}
              first={lazyParams.first}
              totalRecords={
                selectedType === "Folder"
                  ? folderDocumentsData?.folders?.[0]?.documentsConnection?.totalCount
                  : selectedType === "Project"
                    ? projectDocumentsData?.projects?.[0]?.documentsConnection?.totalCount
                    : workspaceDocumentsData?.workSpaces?.[0]?.documentsAggregate?.count
              }
              sortField={lazyParams.sortField}
              sortOrder={lazyParams.sortOrder}
              selection={selectedData}
              onSelectionChange={(e: any) => {
                setSelectedData(e.value);
                // setSelectedNodeKey(e.value.map((item: any) => item.key));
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
              {SignumColumn("url", t("Document"), "url", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: false,
                isFilter: false,
                body: documentTemplate,
                bodyStyle: { textAlign: "center", overflow: "visible" },
                style: { width: "3rem" },
              })}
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
              {SignumColumn("createdAt", t("Created Time"), "createdAt", {
                filterMatchModeOptions: matchModes,
                onFilterApplyClick,
                onFilterClear: handleReset,
                sortable: true,
                isFilter: false,
                body: createdAtTemplate,
              })}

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

            {delDia && (
              <SignumDeleteDialog
                delDia={delDia}
                setDelDia={setDelDia}
                handleDeleteItem={deleteType}
                itemName={document?.name}
              />
            )}

            {importDia && <TypeImport setImportDia={setImportDia} importDia={importDia} />}

            {exportDia && (
              <TypeExport
                typesData={allTypesData}
                setExportDia={setExportDia}
                exportDia={exportDia}
                setSubmitted={setSubmitted}
                submitted={submitted}
              />
            )}
          </div>
        </div>
      </>
    );
  },
);
