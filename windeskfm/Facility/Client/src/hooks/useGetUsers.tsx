import { useMemo } from "react";
import { useGetUsersByIdQuery } from "@/graphql/queries/user/userGetAll.queries.general.hooks";
import { useAppSelector } from "@/app/hook";
import { GetUsersByIdQuery } from "@/graphql/types/user.generalTypes";

function useGetUsersById(userId: string) {
  const auth = useAppSelector((state) => state.auth);

  const { data, loading, error } = useGetUsersByIdQuery({
    variables: {
      where: {
        isDeleted: false,
        realm: auth?.auth?.realm,
      },
      parentOfUsersWhere2: {
        isDeleted: false,
        referenceId: userId,
      },
    },
    skip: !userId,
  });

  const userMapper = (userData: GetUsersByIdQuery) => {
    const user = userData.users?.[0]?.parentOfUsers?.map((userItem) => {
      return {
        id: userItem.uid,
        username: userItem.username,
        firstName: userItem.firstName,
        lastName: userItem.lastName,
        referenceId: userItem.referenceId,
        pid: userItem.pid,
      };
    });
    return user;
  };

  const memoizedData = useMemo(() => (data ? userMapper(data) : undefined), [data]);

  return { data: memoizedData, loading, error };
}

export default useGetUsersById;
