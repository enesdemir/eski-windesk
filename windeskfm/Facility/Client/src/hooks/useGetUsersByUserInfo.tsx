import { useMemo } from "react";
import { useAppSelector } from "@/app/hook";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";

interface UseGetUsersByUsernameProps {
  username?: string;
  pid?: string;
}

function useGetUsersByUserInfo({ username, pid }: UseGetUsersByUsernameProps) {
  const auth = useAppSelector((state) => state.auth);

  const parentOfUsersWhere2 = useMemo(() => {
    const baseWhere = { isDeleted: false };

    if (username) {
      return { ...baseWhere, username };
    }

    if (pid) {
      return { ...baseWhere, pid };
    }

    return baseWhere;
  }, [username, pid]);

  const { data, loading, error } = useGetUsersWithoutWorkspacesByIdQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2,
    },
    skip: !username && !pid,
  });

  const userMapper = (userData: GetUsersWithoutWorkspacesByIdQuery) => {
    const user = userData.users?.[0]?.parentOfUsers?.map((userItem) => {
      return {
        id: userItem.uid,
        username: userItem.username,
        firstName: userItem.firstName,
        lastName: userItem.lastName,
        referenceId: userItem.referenceId,
      };
    });
    return user;
  };

  const memoizedData = useMemo(() => (data ? userMapper(data) : undefined), [data]);

  return { data: memoizedData, loading, error };
}

export default useGetUsersByUserInfo;
