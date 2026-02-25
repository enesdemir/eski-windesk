import { useMemo } from "react";
import { useAppSelector } from "@/app/hook";
import { useWorkSpaceGroupsQuery } from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import { WorkSpaceGroupsQuery } from "@/graphql/types/workorder.generalTypes";

function useGetWSGroupById({ workspaceId, workspaceGroupId }: { workspaceId: string; workspaceGroupId: string }) {
  const auth = useAppSelector((state) => state.auth);

  const { data, loading, error } = useWorkSpaceGroupsQuery({
      variables: {
        where: {
          id: +workspaceId,
          isDeleted: false,
        },
        usingWorkspaceAsUserGroupUserGroupsWhere2: {
          isDeleted: false,
          id: +workspaceGroupId,
        },
      },
      skip: workspaceGroupId !== undefined ? false : true,
    });

  const userMapper = (groupData: WorkSpaceGroupsQuery) => {
    const group = groupData?.workSpaces?.[0]?.usingWorkspaceAsUserGroupUserGroups?.map((groupItem) => {
      return {
        id: groupItem.id,
        name: groupItem.name,
        referenceId: groupItem.referenceId,
      };
    });
    return group;
  };

  const memoizedData = useMemo(() => (data ? userMapper(data) : undefined), [data]);

  return { data: memoizedData, loading, error };
}

export default useGetWSGroupById;
