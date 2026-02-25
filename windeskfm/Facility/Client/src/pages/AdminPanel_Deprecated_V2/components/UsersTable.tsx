import { useAppSelector } from "@/app/hook";
import { SignumGeneralDialog } from "@/components/SignumComponents";
import { useGetUsersWithPaginationQuery } from "@/graphql/queries/user/userMain.gueries.general.hooks";
import { SortDirection } from "@/Enums/Common/common.enum";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Paginator } from "primereact/paginator";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { CompositeRolesPickList } from "./CompositeRolesPickList";

export const UsersTable = () => {
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  const [showRolePiclList, setShowRolePickList] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>();
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [assignRolesLoading, setAssignRolesLoading] = useState<boolean>(false);

  const [lazyParams, setLazyParams] = useState({
    first: 0,
    rows: 10,
    page: 0,
    orderByColumn: ["name"],
    sortField: "createdAt",
    sortOrder: 1,
    filters: {},
  });

  const {
    data: usersData,
    loading: usersDataLoading,
    error: usersDataError,
  } = useGetUsersWithPaginationQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
      },
      parentOfUsersConnectionWhere2: {
        node: {
          isDeleted: false,
        },
      },
      usersConnectionWhere2: {
        realm: auth?.auth?.realm,
        isDeleted: false,
        parentOfUsers_SOME: {
          isDeleted: false,
        },
      },
      options: {
        limit: lazyParams.rows,
        offset: lazyParams.first,
        sort: [
          {
            username: "ASC" as SortDirection,
          },
        ],
      },
    },
  });

  const mappedUsers = (users: any) => {
    const mappedUsers = users?.users?.[0]?.parentOfUsers?.map((user: any) => {
      return {
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        referenceId: user.referenceId,
      };
    });

    return mappedUsers;
  };

  const memoizedUsers = useMemo(() => {
    return mappedUsers(usersData);
  }, [mappedUsers]);

  const mappedTotalCount = (users: any) => {
    let mappedTotalCount = users?.usersConnection?.edges?.[0]?.node?.parentOfUsersConnection?.totalCount;

    return mappedTotalCount;
  };

  const memeoizedTotalCount = useMemo(() => {
    return mappedTotalCount(usersData);
  }, [mappedTotalCount]);

  const countTemplate = () => t("Showing {first} to {last} of {totalRecords} records");

  const onPage = (event: any) => {
    setLazyParams(event);
  };

  const onPageChange = (event: any) => {
    setLazyParams((prev: any) => {
      return { ...prev, ...event };
    });
  };

  return (
    <div className="card">
      <DataTable
        value={memoizedUsers}
        loading={usersDataLoading}
        selectionMode="single"
        onPage={onPage}
        totalRecords={200}
        emptyMessage={t("Users not found")}
        tableStyle={{ minWidth: "50rem" }}
        selection={selectedUser}
        onSelectionChange={(e: any) => {
          setSelectedUser(e?.value);
          console.log("e value", e?.value);
          setShowRolePickList(true);
        }}
      >
        <Column field="username" header={t("User Name")} sortable></Column>
        <Column field="firstName" header={t("First Name")} sortable></Column>
        <Column field="lastName" header={t("Last Name")} sortable></Column>
      </DataTable>

      <Paginator
        first={lazyParams?.first}
        rows={lazyParams?.rows}
        totalRecords={memeoizedTotalCount}
        onPageChange={onPageChange}
        currentPageReportTemplate={countTemplate()}
        template={{
          layout:
            "CurrentPageReport FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink RowsPerPageDropdown",
        }}
        rowsPerPageOptions={[10, 25, 50]}
      />

      <SignumGeneralDialog
        show={showRolePiclList}
        setShow={setShowRolePickList}
        onHide={() => {
          setShowRolePickList(false);
          setSubmitted(false);
          setSelectedUser(null);
        }}
        title={selectedUser ? t("Roles of", { name: selectedUser?.firstName + " " + selectedUser?.lastName }) : ""}
        handleSubmit={() => {
          setSubmitted(true);
        }}
        submitButtonLoading={assignRolesLoading}
      >
        <CompositeRolesPickList
          selectedUser={selectedUser}
          submitted={submitted}
          setSubmitted={setSubmitted}
          setAssignRolesLoading={setAssignRolesLoading}
        />
      </SignumGeneralDialog>
    </div>
  );
};
