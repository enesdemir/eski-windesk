import { useEffect, useMemo, useRef, useState } from "react";
import { Dropdown } from "primereact/dropdown";
import { useTranslation } from "react-i18next";

import useToast from "@/hooks/useToast";
import { SignumLoading } from "@/components/SignumComponents";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";
import { useAppSelector } from "@/app/hook";
import { uniqArray } from "@/utils/array.utils";
import {
  WorkSpaceGropUserReferenceIdsQuery
} from "@/graphql/types/workorder.generalTypes";
import { useWorkSpaceGropUserReferenceIdsQuery } from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";

type CurrentUser = {
  id: number;
  name: string;
  referenceId: string;
};

type SelectedGroup = {
  id: number;
  labels: string[];
  name: string;
};

export interface UserOption {
  username: string;
  referenceId: string;
  firstName: string;
  lastName: string;
  email?: string;
  pid?: string;
}

interface Params {
  fieldLabel: string;
  placeholder: string;
  className?: string;
  isDisabled?: boolean;
  required?: string;
  selectedGroup: SelectedGroup;
  selectedUser: UserOption | null;
  setSelectedUser: React.Dispatch<React.SetStateAction<UserOption | null>>;
  workspace: any;
  currentUser?: CurrentUser;
}

const WorkSpaceGroupUsers = ({
  fieldLabel,
  placeholder,
  className,
  isDisabled,
  required,
  selectedGroup,
  selectedUser,
  setSelectedUser,
  workspace,
  currentUser
}: Params) => {
  const { t } = useTranslation(["common"]);
  const auth = useAppSelector((state) => state.auth);

  const dropdownRef = useRef<Dropdown | null>(null);

  const currentUserID = useAppSelector((state) => state.auth.auth.id);

  // -------------------
  // GROUP USERS QUERY
  // -------------------

  const { data: wsGroupUsersData } = useWorkSpaceGropUserReferenceIdsQuery({
    variables: {
      where: { id: workspace.id, isDeleted: false },
      usingWorkspaceAsUserGroupUserGroupsWhere2: {
        isDeleted: false,
        id: selectedGroup.id
      },
      hasMemberUsersConnectionWhere2: {
        edge: {
          isDeleted: false
        }
      }
    },
    skip: selectedGroup?.id === undefined
  });

  const getReferenceIds = (users: WorkSpaceGropUserReferenceIdsQuery) => {
    return users?.workSpaces?.flatMap((ws) =>
      ws?.usingWorkspaceAsUserGroupUserGroups?.flatMap((group) =>
        group?.hasMemberUsersConnection?.edges?.map((e) => e?.node?.referenceId)
      )
    );
  };

  const wsGroupsUserReferenceIds = useMemo(
    () =>
      uniqArray(
        getReferenceIds(
          wsGroupUsersData ?? ({} as WorkSpaceGropUserReferenceIdsQuery)
        )
      ),
    [wsGroupUsersData]
  );

  // -------------------
  // USERS QUERY
  // -------------------

  const {
    data: users,
    loading
  } = useGetUsersWithoutWorkspacesByIdQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm
      },
      parentOfUsersWhere2: {
        isActive: true,
        isDeleted: false,
        referenceId_IN: wsGroupsUserReferenceIds,
        OR: [{ isSystemUser: false }, { isSystemUser: null }]
      }
    },
    skip: !wsGroupsUserReferenceIds
  });

  const userList: UserOption[] =
    users?.users?.[0]?.parentOfUsers ?? [];

  const handleChange = (e: any) => {
    const selectedRef = e.value;
    const user = userList.find((u) => u.referenceId === selectedRef) || null;
    setSelectedUser(user);
  };


  useEffect(() => {

    if (currentUserID && userList.length > 0) {
      const user =
        userList.find((u) => u.referenceId === currentUserID) || null;
      setSelectedUser(user);
    }
  }, [currentUserID, userList]);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>

      <Dropdown
        ref={dropdownRef}
        className={required}
        value={selectedUser?.referenceId ?? null}
        options={userList}
        optionLabel="firstName"
        optionValue="referenceId"

        itemTemplate={(option: UserOption) =>

          option.pid ?
            `${option.firstName} ${option.lastName} ${option.pid} ` :
            `${option.firstName} ${option.lastName} ${"("} ${option.username} ${")"}`
        }
        valueTemplate={(option: UserOption, props) =>
          option ? `${option.firstName} ${option.lastName}` : t(placeholder)
        }

        onChange={handleChange}
        filter
        placeholder={t(placeholder)}
        style={{ width: "100%" }}
        disabled={isDisabled ?? false}
        emptyMessage={loading ? <SignumLoading /> : t("No Data Found")}
        showClear
      />



    </>
  );
};

export default WorkSpaceGroupUsers;
