import React, { useEffect, useState } from "react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import * as yup from "yup";

import useToast from "../../../../hooks/useToast";
import AdminService, { ContainerType, ProcessType } from "../../../../services/admin";
import { SignumGeneralDialog } from "../../../../components/SignumComponents";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { useWorkSpacesUsersWithPaginationAndFilterQuery } from "../../../../graphql/queries/workorder/workspaceUsers.queries.general.hooks";
import { useWorkSpacesGroupUsersWithFilterQuery } from "../../../../graphql/queries/workorder/workSpaceGroups.queries.general.hooks";

interface Params {
  selectedGroupId: string;
  selectedGroup: any;
  getGroups: () => void;
  addUsersDia: boolean;
  setAddUsersDia: React.Dispatch<React.SetStateAction<boolean>>;
  getGroupUsers: () => void;
  selectedWorkspaceId?: any;
  shouldRefetchSavedUsersToGroup: boolean;
  setShouldRefetchSavedUsersToGroup: React.Dispatch<React.SetStateAction<boolean>>;
}

export const WorkspaceGroupUserAddTableOld = ({
  addUsersDia,
  setAddUsersDia,
  selectedGroup,
  getGroupUsers,
  selectedWorkspaceId,
  shouldRefetchSavedUsersToGroup,
  setShouldRefetchSavedUsersToGroup,
}: Params) => {
  const { toast } = useToast();
  const { t } = useTranslation(["common"]);
  const [data, setData] = useState<any>();
  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    sortField: null || undefined,
    sortOrder: 1,
    filters: {},
  });
  const [selectedUsers, setSelectedUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [first, setFirst] = useState(10);
  const [after, setAfter] = useState("");
  const [cursors, setCursors] = useState<string[]>([""]);

  const schema = yup.object({});

  const {
    formState: { errors },
    control,
  } = useForm({
    defaultValues: {
      ...data,
    },
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    if (addUsersDia === true) {
      refetchWorkspaceGroupUsers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addUsersDia]);

  useEffect(() => {
    if (shouldRefetchSavedUsersToGroup) {
      refetchWorkspaceGroupUsers();
      setShouldRefetchSavedUsersToGroup(false);
    }
  }, [shouldRefetchSavedUsersToGroup]);

  useEffect(() => {
    allworkspaceUsersRefetch({
      where: {
        id: +selectedWorkspaceId, // workspace id
        isDeleted: false,
        hasMemberUsersConnection_SOME: {
          edge: {
            isDeleted: false,
          },
        },
      },
      hasMemberUsersConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      first: first,
      after: after,
    });
  }, [first, after]);

  const {
    data: workspaceGroupUsersData,
    loading: workspaceGroupUsersLoading,
    error: workspaceGroupUsersError,
    refetch: refetchWorkspaceGroupUsers,
  } = useWorkSpacesGroupUsersWithFilterQuery({
    variables: {
      where: {
        id: +selectedWorkspaceId,
        isDeleted: false,
      },
      usingWorkspaceAsUserGroupUserGroupsWhere2: {
        referenceId: selectedGroup?.id,
      },
      hasMemberUsersConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
    },
  });

  const {
    data: allworkspaceUsersData,
    loading: allworkspaceUsersLoading,
    error: allworkspaceUsersError,
    refetch: allworkspaceUsersRefetch,
  } = useWorkSpacesUsersWithPaginationAndFilterQuery({
    variables: {
      where: {
        id: +selectedWorkspaceId, // workspace id
        isDeleted: false,
        hasMemberUsersConnection_SOME: {
          edge: {
            isDeleted: false,
          },
        },
      },
      hasMemberUsersConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
      },
      first: first,
      after: after,
    },
    notifyOnNetworkStatusChange: true,
  });

  const mappedWorspaceUsers = (workspaceUsers: any) => {
    return workspaceUsers?.workSpaces?.[0]?.hasMemberUsersConnection?.edges?.map((user: any) => {
      return {
        referenceId: user?.node?.userOriginal?.properties?.referenceId,
        firstName: user?.node?.userOriginal?.properties?.firstName,
        lastName: user?.node?.userOriginal?.properties?.lastName,
        userName: user?.node?.userOriginal?.properties?.username,
        cursor: user?.cursor,
      };
    });
  };

  const memoizedWorkspaceUsers = React.useMemo(() => {
    return mappedWorspaceUsers(allworkspaceUsersData);
  }, [allworkspaceUsersData]);

  const mappedWorkspaceUsersTotalCount = (workspaceUsers: any) => {
    return workspaceUsers?.workSpaces?.[0]?.hasMemberUsersConnection?.totalCount;
  };

  const memoizedWorkspaceUsersTotalCount = React.useMemo(() => {
    return mappedWorkspaceUsersTotalCount(allworkspaceUsersData);
  }, [allworkspaceUsersData]);

  const mappedGroupUserIDs = (groupUsers: any) => {
    return groupUsers?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroups?.[0]?.hasMemberUsersConnection?.edges?.map(
      (user: any) => {
        return { referenceId: user?.node?.userOriginal?.properties?.referenceId };
      },
    );
  };

  const memoizedGroupUserIDs = React.useMemo(() => {
    return mappedGroupUserIDs(workspaceGroupUsersData);
  }, [workspaceGroupUsersData]);

  const onSubmit = () => {
    setLoading(true);

    const selectedUsersIds = selectedUsers.map((user) => {
      return { id: user.referenceId.toString() };
    });

    let params = {
      userIdArray: selectedUsersIds,
      groupIds: [selectedGroup.id],
      containerId: +selectedWorkspaceId,
      containerType: ContainerType.WorkSpace,
      processType: ProcessType.Add,
    };

    AdminService.addUsersToWorkspaceGroup(params)
      .then(async (res) => {
        toast?.current?.show({
          severity: "success",
          summary: t("Successful"),
          detail: t("User added to group successfully"),
          life: 3000,
        });
        getGroupUsers();
        setLoading(false);
        setAddUsersDia(false);
      })
      .catch((err) => {
        setLoading(false);
        toast?.current?.show({
          severity: "error",
          summary: t("Error"),
          detail: err.response ? err.response.data.message : err.message,
          life: 3000,
        });
      });
    setSelectedUsers([]);
  };

  const onPage = (event: any) => {
    setLazyParams(event);
    setFirst(event.rows);

    if (event?.page > lazyParams?.page && event?.page !== 0) {
      //note if user clicks on the next page
      setCursors((prevCursors) => {
        const newCursors = [...prevCursors];
        newCursors[event?.page] = memoizedWorkspaceUsers[event.rows - 1]?.cursor;
        return newCursors;
      });

      setAfter(memoizedWorkspaceUsers[event.rows - 1]?.cursor);
    } else {
      //note if user clicks on the previous page
      setAfter(cursors[event?.page || ""]);
    }
  };

  const onSort = (event: any) => {
    setLazyParams(event);
  };

  const isSelectable = (data: any) => {
    let check: boolean = false;
    memoizedGroupUserIDs?.filter((user: any) => {
      if (user?.referenceId === data?.referenceId) {
        check = true;
      }
      return user?.referenceId === data?.referenceId;
    });
    return !check;
  };

  const isRowSelectable = (event: any) => (event.data ? isSelectable(event.data) : true);

  const rowClassName = (data: any) => (isSelectable(data) ? "" : "p-disabled");

  return (
    <div className="formgrid grid">
      <SignumGeneralDialog
        title={t("Add User To <group_name>", { name: selectedGroup?.name })}
        show={addUsersDia}
        setShow={setAddUsersDia}
        handleSubmit={() => {
          onSubmit();
        }}
        submitButtonLoading={loading}
        onHide={() => {
          setSelectedUsers([]);
          setLazyParams({
            first: 0,
            rows: 10,
            page: 0,
            sortField: null || undefined,
            sortOrder: 1,
            filters: {},
          });
          setFirst(10);
          setAfter("");
          setCursors([]);
        }}
      >
        <DataTable
          value={memoizedWorkspaceUsers || []}
          paginator
          rows={lazyParams.rows}
          rowsPerPageOptions={[10, 15, 25, 50]}
          tableStyle={{ minWidth: "50rem" }}
          onSort={onSort}
          onPage={onPage}
          first={lazyParams.first}
          lazy
          loading={allworkspaceUsersLoading}
          selectionMode="multiple"
          selection={selectedUsers}
          onSelectionChange={(e: any) => {
            setSelectedUsers(e.value);
          }}
          metaKeySelection={false}
          totalRecords={memoizedWorkspaceUsersTotalCount}
          rowClassName={rowClassName || undefined}
          isDataSelectable={isRowSelectable || null} //note this may not effect the row selection, todo: check
          paginatorTemplate="RowsPerPageDropdown FirstPageLink PrevPageLink CurrentPageReport NextPageLink"
          currentPageReportTemplate="{first} to {last} of {totalRecords}"
        >
          <Column field="userName" header={t("Username")}></Column>
          <Column field="firstName" header={t("First Name")}></Column>
          <Column field="lastName" header={t("Last Name")}></Column>
        </DataTable>
      </SignumGeneralDialog>
    </div>
  );
};
