import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDataTable, SignumDeleteDialog } from "../../../../../../components/SignumComponents";
import { SignumColumn } from "../../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../../hooks/useToast";
import FolderService from "../../../../../../services/folder";
import { FolderGroupForm } from "../../forms/FolderGroupForm";
import { FolderGroupAddbar } from "./FolderGroupAddbar";
import { FolderGroupUsersTable } from "./FolderGroupUsersTable";

interface Params {
  selectedWorkspaceId?: any;
  selectedFolderId?: any;
  refresh?: boolean;
  setRefresh?: any;
  setRefreshImmediately?: any;
  setRefreshThisPage?: any;
  selectedType?: any;
}

export function FolderGroupsTable({
  selectedWorkspaceId,
  selectedFolderId,
  refresh,
  setRefreshThisPage,
  selectedType,
}: Params) {
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });
  const [groupsData, setGroupsData] = useState<any>();
  const { toast } = useToast();
  const [selectedGroup2, setSelectedGroup2] = useState<any>({});
  const [selectedData, setSelectedData] = useState(null);
  const [isUpdate, setIsUpdate] = useState<boolean>(false);
  const [editDia, setEditDia] = useState<boolean>(false);
  const [selectedNodeId, setSelectedNodeId] = useState<any>("");
  const [selectedNode, setSelectedNode] = useState<any>();
  const [submitted, setSubmitted] = useState(false);
  const [addUsersDia, setAddUsersDia] = useState(false);
  const [delDia, setDelDia] = useState(false);
  const [searchKey, setSearchKey] = useState("");
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation(["common"]);

  useEffect(() => {
    if (refresh) {
      getGroups();
    }
  }, [refresh]);

  useEffect(() => {
    setRefreshThisPage();
  }, [lazyParams]);

  const matchModes = [
    { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
    { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
    { label: t("Contains"), value: FilterMatchMode.CONTAINS },
  ];

  const handleEdit = (rowData: any) => {
    setIsUpdate(true);
    setEditDia(true);
    setSelectedNodeId(rowData?.id);
  };

  const handleDelete = async () => {
    await FolderService.deleteGroup(selectedGroup2?.id, selectedWorkspaceId, selectedFolderId, selectedType)
      .then(async (response) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: 'Group "' + selectedGroup2?.name + '" has deleted successfully',
          life: 3000,
        });
        getGroups();
        setDelDia(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setDelDia(false);
      });
  };

  // const getAllGroups = () => {
  //     WorkspaceGroupsService.findAllGroups(
  //         {
  //             page: lazyParams.page + 1,
  //             limit: lazyParams.rows,
  //             orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
  //             orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"]
  //         }
  //     )
  //         .then((response) => {
  //             setGroupsData(response?.data?.groups);
  //         })
  //         .catch((error) => {
  //             toast?.current?.show({
  //                 severity: "error",
  //                 summary: t("Error"),
  //                 detail: error.response ? error.response.data.message : error.message,
  //                 life: 2000,
  //             });
  //         });
  // }

  const getGroups = () => {
    setLoading(true);
    FolderService.getGroups(
      selectedWorkspaceId,
      selectedFolderId,
      {
        page: lazyParams.page + 1,
        limit: lazyParams.rows,
        orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
        orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
      },
      selectedType,
    )
      .then((response) => {
        setGroupsData(response?.data);
        setLoading(false);
      })
      .catch((error) => {
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: error.response ? error.response.data.message : error.message,
          life: 2000,
        });
        setLoading(false);
      });
  };

  const handleFindInPageSearch = async (event: any) => {
    const options = {
      keys: ["name"],
      threshold: 0.1,
      location: 0,
      distance: 100,
    };
    const fuse = new Fuse(groupsData, options);

    if (event.key === "Enter") {
      event.preventDefault();
      let _searchKey = await event.target.value;
      if (_searchKey !== "") {
        setSearchKey(_searchKey);

        let results = fuse.search(_searchKey);
        // setTypeCounts(results.length);
        let _data = results.map((result: any) => result.item);
        // setData(_data);
        setGroupsData(_data);
      } else {
        getGroups();
      }
    }
  };

  const handleReset = async () => {
    setSearchKey("");
    getGroups();
  };

  const countTemplate = () => {
    const typesString = "Showing {first} to {last} of {totalRecords} Groups";
    return typesString;
  };

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onSort = (event: any) => {
    setLazyParams((prev) => {
      return { ...prev, ...event };
    });
  };

  const onFilterApplyClick = (e: any) => {
    // let _searchKey = e.constraints.constraints[0].value;
    // let searchType = e.constraints.constraints[0].matchMode.toUpperCase();
    // if (searchType === "STARTSWITH") {
    //     searchType = "STARTS WITH";
    // }
    // if (searchType === "ENDSWITH") {
    //     searchType = "ENDS WITH";
    // }
    // setColumnSearchKey(_searchKey);
    // setSelectedColumn(e.field);
    // setSearchType(searchType);
    // setLoadingCount(true);
    // setIsSortable(false);
    // TypesService.getSearchColumnTypeCounts({
    //     searchColumn: e.field,
    //     searchString: _searchKey,
    //     searchType: searchType
    // })
    //     .then((response) => {
    //         setTypeCounts(response.data.totalCount);
    //         sortable(response.data.totalCount);
    //         setLoadingCount(false);
    //     })
    // setLoading(true);
    // TypesService.findSearchByColumn({
    //     page: lazyParams.page + 1,
    //     limit: lazyParams.rows,
    //     orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
    //     orderByColumn: lazyParams.sortField ? lazyParams.sortField : "",
    //     searchColumn: e.field,
    //     searchString: _searchKey,
    //     searchType: searchType
    // })
    //     .then((response) => {
    //         // setData(response.data.children);
    //         setTypesData(response.data.children);
    //         _searchKey = "";
    //         setLoading(false);
    //     })
    //     .catch((err) => {
    //         toast?.current?.show({
    //             severity: "error",
    //             summary: "Error",
    //             detail: err.response ? err.response.data.message : err.message,
    //             life: 2000,
    //         });
    //         setLoading(false);
    //     });
  };

  return (
    <div className="grid crud-demo">
      <div className="col-12">
        <FolderGroupAddbar
          setGroupsData={setGroupsData}
          getGroups={getGroups}
          selectedWorkspaceId={selectedWorkspaceId}
          selectedFolderId={selectedFolderId}
          selectedType={selectedType}
        />
      </div>
      <div className="col-12">
        {/* <Button
          label="Refresh Table"
          onClick={() => getGroups()}
          className="p-text-raised p-button-outlined p-button-success"

        />
        <br/> */}
        <SignumDataTable
          title={"Groups"}
          value={groupsData}
          rows={lazyParams.rows}
          handleEdit={handleEdit}
          handleDelete={(rowData: any) => {
            // handleDelete(rowData)
            setSelectedGroup2(rowData);
            setDelDia(true);
          }}
          handleAddUsers={(rowData: any) => {
            setSelectedNodeId(rowData?.id);
            setAddUsersDia(true);
            setSelectedNode(rowData);
            console.log("selected node:", rowData);
          }}
          handleFindInPageSearch={handleFindInPageSearch}
          handleReset={handleReset}
          loading={loading}
          onPage={onPage}
          onSort={onSort}
          first={lazyParams.first}
          totalRecords={groupsData?.length}
          sortField={lazyParams.sortField}
          sortOrder={lazyParams.sortOrder}
          selection={selectedData}
          onSelectionChange={(e: any) => {
            setSelectedData(e.value);
            //   setSelectedNodeKey(e.value.map((item: any) => item.key));
            //       if (!isToolbarActive) {
            //           setSelectedTypes(e.value.map((item: any) => item.key));
            //       }
          }}
          //   currentPageReportTemplate={countTemplate()}
          // onColumnToggle={onColumnToggle}
          //   selectedColumns={selectedColumns}
          //   handleColumnSelect={() => setColumnShowDia(true)}
          //   ref={dtRef}
          filterMatchModeOptions={matchModes}
          onFilterApplyClick={onFilterApplyClick}
          //   onFilterClear={handleReset}
          sortable={true}
          currentPageReportTemplate={countTemplate()}
          rowsPerPageOptions={[10, 25, 50]}
          isSelectionBoxPassive={true}
        >
          {SignumColumn("name", t("Name"), "name", {
            filterMatchModeOptions: matchModes,
            onFilterApplyClick,
            onFilterClear: handleReset,
            sortable: true,
          })}
        </SignumDataTable>
      </div>

      <SignumDeleteDialog
        delDia={delDia}
        handleDeleteItem={handleDelete}
        setDelDia={setDelDia}
        itemName={selectedGroup2?.name}
      />
      <FolderGroupForm
        submitted={submitted}
        setSubmitted={setSubmitted}
        selectedNodeId={selectedNodeId}
        editDia={editDia}
        getGroups={getGroups}
        setEditDia={setEditDia}
        isUpdate={isUpdate}
        setIsUpdate={setIsUpdate}
        selectedType={selectedType}
      />

      <FolderGroupUsersTable
        addUsersDia={addUsersDia}
        getGroups={getGroups}
        selectedGroupId={selectedNode?.id}
        selectedGroup={selectedNode}
        setAddUsersDia={setAddUsersDia}
        selectedWorkspaceId={selectedWorkspaceId}
        selectedFolderId={selectedFolderId}
        selectedType={selectedType}
      />
    </div>
  );
}
