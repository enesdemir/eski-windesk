//Bu component ile workspace user'ın olduğu grupları bulup tekrar bu gruplarda olan userları getiriyoruz

import { useMemo } from "react";
import { Dropdown } from "primereact/dropdown";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import useToast from "@/hooks/useToast";
import { useAppSelector } from "@/app/hook";
import {
  useGroupsRelatedUserQuery,
  useUsersRelatedGroupsQuery,
} from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import { GroupsRelatedUserQuery, UsersRelatedGroupsQuery } from "@/graphql/types/workorder.generalTypes";
import { uniqArray } from "@/utils/array.utils";

interface Params {
  fieldLabel: string;
  name: string;
  placeholder: string;
  control: any;
  errors: any;
  data: any;
  className?: string;
  isDisabled?: boolean;
  setSelectedUser?: any;
  required?: string;
}

interface UserNode {
  id: number;
  name: string;
  referenceId: string;
  __typename: string;
}

const CustomWorkspaceGroupUsers = ({
  fieldLabel,
  name,
  placeholder,
  control,
  errors,
  data,
  className,
  isDisabled,
  setSelectedUser,
  required,
}: Params) => {
  const { toast } = useToast();
  const auth = useAppSelector((state) => state.auth);
  const { t } = useTranslation(["common"]);

  const {
    data: groupData,
    loading: groupLoading,
    error: groupError,
  } = useGroupsRelatedUserQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth.auth.realm,
      },
      userGroupsHasMemberConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
      parentOfUsersWhere2: {
        referenceId: auth.auth.id,
      },
    },
  });

  const groupsMapper = (groupData: GroupsRelatedUserQuery["userMains"]) => {
    let referenceIds: string[] = [];

    if (groupData && groupData?.[0] && groupData?.[0]?.parentOfUsers) {
      groupData?.[0]?.parentOfUsers?.forEach((user) => {
        if (user.userGroupsHasMemberConnection && user.userGroupsHasMemberConnection.edges) {
          user.userGroupsHasMemberConnection.edges.forEach((edge) => {
            if (edge.node && edge.node.referenceId) {
              referenceIds.push(edge.node.referenceId);
            }
          });
        }
      });
    }
    return referenceIds;
  };

  const memoizedGroups = useMemo(
    () => uniqArray(groupsMapper(groupData?.userMains ?? [])),
    [groupData],
  );

  const {
    data: userData,
    loading: userLoading,
    error: userError,
  } = useUsersRelatedGroupsQuery({
    variables: {
      where: {
        isDeleted: false,
        referenceId_IN: memoizedGroups,
      },
      hasMemberUsersConnectionWhere2: {
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      },
    },
  });

  const usersMapper = (userData: UsersRelatedGroupsQuery) => {
    if (!userData?.userGroupVirtualWorkSpaces) return [];
    let uniqueUsers: any = [];

    uniqueUsers = userData?.userGroupVirtualWorkSpaces.reduce((acc, group) => {
      group.hasMemberUsersConnection.edges.forEach((edge) => {
        if (!acc.has(edge.node.referenceId)) {
          acc.set(edge.node.referenceId, edge.node);
        }
      });
      return acc;
    }, new Map());

    uniqueUsers = Array.from(uniqueUsers.values());

    return uniqueUsers;
  };

  const memoizedUsers = useMemo(() => (userData ? usersMapper(userData) : []), [userData, memoizedGroups]);

  return (
    <>
      <h5 className={className} style={{ marginBottom: "0.5em" }}>
        {t(fieldLabel)}
      </h5>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Dropdown
            className={required}
            value={field.value}
            options={memoizedUsers}
            optionLabel="name"
            optionValue="referenceId"
            onChange={(e) => {
              field.onChange(e.value);
              if (setSelectedUser !== undefined) {
                setSelectedUser(e.value);
              }
            }}
            filter
            placeholder={t(placeholder)}
            style={{ width: "100%" }}
            disabled={isDisabled ? isDisabled : false}
            emptyMessage={t("No Data Found")}
          />
        )}
      />
      <p style={{ color: "red" }}>{errors[name]?.message}</p>
    </>
  );
};

export default CustomWorkspaceGroupUsers;
