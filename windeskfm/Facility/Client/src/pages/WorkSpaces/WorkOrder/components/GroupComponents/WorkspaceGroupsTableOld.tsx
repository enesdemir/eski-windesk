import Fuse from "fuse.js";
import { FilterMatchMode } from "primereact/api";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import { SignumDataTable, SignumDeleteDialog } from "../../../../../components/SignumComponents";
import { SignumColumn } from "../../../../../components/SignumComponents/SignumDataTable";
import useToast from "../../../../../hooks/useToast";
import WorkspaceGroupsService from "../../../../../services/workspaceGroups";
import { WorkspaceGroupForm } from "../../forms/WorkspaceGroupForm";
import { WorkspaceGroupAddBar } from "./WorkspaceGroupAddBar";
import { WorkspaceGroupUsersTableOld } from "./WorkspaceGroupUsersTableOld";
import AdminService, { ContainerType, OperationalType } from "../../../../../services/admin";

interface Params {
  selectedWorkspaceId: string;
  refresh?: boolean;
  setRefresh?: any;
  setRefreshImmediately?: any;
  setRefreshThisPage?: any;
}

export const WorkspaceGroupsTableOld = React.forwardRef(
  ({ selectedWorkspaceId, refresh, setRefreshThisPage }: Params, ref: React.Ref<any>) => {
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
    const [selectedGroup, setSelectedGroup] = useState<any>();
    const [selectedNode, setSelectedNode] = useState<any>();
    const [submitted, setSubmitted] = useState(false);
    const [showGroupUsersDia, setShowGroupUsersDia] = useState(false);
    const [delDia, setDelDia] = useState(false);
    const [loading, setLoading] = useState(false);
    const [totalCount, setTotalCount] = useState(10);

    const { t } = useTranslation(["common"]);

    const matchModes = [
      { label: t("Starts With"), value: FilterMatchMode.STARTS_WITH },
      { label: t("Ends With"), value: FilterMatchMode.ENDS_WITH },
      { label: t("Contains"), value: FilterMatchMode.CONTAINS },
    ];

    const handleEdit = (rowData: any) => {
      setIsUpdate(true);
      setEditDia(true);
      setSelectedNodeId(rowData.id);
      setSelectedGroup(rowData);
      console.log("rowData", rowData);
    };

    const handleDelete = async () => {
      await WorkspaceGroupsService.deleteGroup(selectedGroup2?.id, selectedWorkspaceId)
        .then(async (response) => {
          toast?.current?.show({
            severity: "success",
            summary: t("Successful"),
            // detail: t('Group "' + selectedGroup2?.name + '" has deleted successfully'),
            detail: t("Group <group_name> has deleted successfully", { name: selectedGroup2?.name }),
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

    const getGroups = async () => {
      setLoading(true);
      await AdminService.getAllWorkspaceGroups(
        +selectedWorkspaceId,
        ContainerType.WorkSpace,
        OperationalType.OperationalGroup,
        {
          page: lazyParams.page + 1,
          limit: lazyParams.rows,
          orderBy: lazyParams.sortOrder === 1 ? "ASC" : "DESC",
          orderByColumn: lazyParams.sortField ? [lazyParams.sortField] : ["name"],
        },
      )
        .then((response) => {
          setGroupsData(response?.data?.groups);
          setTotalCount(response?.data?.totalCount?.count);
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

    useEffect(() => {
      if (refresh) {
        getGroups();
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [refresh, lazyParams]);

    useEffect(() => {
      setRefreshThisPage();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lazyParams]);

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
          let results = fuse.search(_searchKey);
          let _data = results.map((result: any) => result.item);
          setGroupsData(_data);
        } else {
          getGroups();
        }
      }
    };

    const handleReset = async () => {
      getGroups();
    };

    const countTemplate = () => {
      const typesString = t("Showing {first} to {last} of {totalRecords} Groups");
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
      console.log("on filter apply click");
    };

    return (
      <div className="grid crud-demo">
        <div className="col-12">
          <WorkspaceGroupAddBar
            setGroupsData={setGroupsData}
            getGroups={getGroups}
            selectedWorkspaceId={selectedWorkspaceId}
          />
        </div>
        <div className="col-12">
          <SignumDataTable
            title={"Groups"}
            value={groupsData}
            rows={lazyParams.rows}
            handleEdit={handleEdit}
            handleDelete={(rowData: any) => {
              setSelectedGroup2(rowData);
              setDelDia(true);
            }}
            handleAddUsers={(rowData: any) => {
              setSelectedNodeId(rowData?.id);
              setShowGroupUsersDia(true);
              setSelectedNode(rowData);
            }}
            handleFindInPageSearch={handleFindInPageSearch}
            handleReset={handleReset}
            loading={loading}
            onPage={onPage}
            onSort={onSort}
            first={lazyParams.first}
            totalRecords={totalCount}
            sortField={lazyParams.sortField}
            sortOrder={lazyParams.sortOrder}
            selection={selectedData}
            onSelectionChange={(e: any) => {
              setSelectedData(e.value);
            }}
            filterMatchModeOptions={matchModes}
            onFilterApplyClick={onFilterApplyClick}
            sortable={true}
            currentPageReportTemplate={countTemplate()}
            rowsPerPageOptions={[10, 25, 50]}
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
        <WorkspaceGroupForm
          submitted={submitted}
          setSubmitted={setSubmitted}
          selectedNodeId={selectedNodeId}
          editDia={editDia}
          getGroups={getGroups}
          setEditDia={setEditDia}
          isUpdate={isUpdate}
          setIsUpdate={setIsUpdate}
          selectedGroup={selectedGroup}
        />

        <WorkspaceGroupUsersTableOld
          showGroupUsersDia={showGroupUsersDia}
          setShowGroupUsersDia={setShowGroupUsersDia}
          getGroups={getGroups}
          selectedGroupId={selectedNode?.id}
          selectedGroup={selectedNode}
          selectedWorkspaceId={selectedWorkspaceId}
        />
      </div>
    );
  },
);