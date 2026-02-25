import { useMemo } from "react";
import { useAppSelector } from "@/app/hook";
import { GetUsersWithoutWorkspacesByIdQuery } from "@/graphql/types/user.generalTypes";
import { useGetUsersWithoutWorkspacesByIdQuery } from "@/graphql/queries/user/userGetAllWithoutWorkspaces.general.hooks";

function useGetUsersByIdMultiple(userId: Array<string>) {
  const auth = useAppSelector((state) => state.auth);

  const { data, loading, error } = useGetUsersWithoutWorkspacesByIdQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        referenceId_IN: userId,
      },
    },
    skip: userId !== undefined && userId.length > 0 ? false : true,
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

export default useGetUsersByIdMultiple;
