import { useMemo } from "react";
import { useAppSelector } from "@/app/hook";
import { useWorkSpaceGroupsQuery } from "@/graphql/queries/workorder/workSpaceGroups.queries.general.hooks";
import { WorkSpaceGroupsQuery } from "@/graphql/types/workorder.generalTypes";
import { uniqArray } from "@/utils/array.utils";

function useGetWSGroupByIdMultiple(workspaceGroupId: Array<number>) {
  const auth = useAppSelector((state) => state.auth);

  const dedupedGroupIds = useMemo(() => uniqArray(workspaceGroupId), [workspaceGroupId]);

  const { data, loading, error } = useWorkSpaceGroupsQuery({
      variables: {
        where: {
          isDeleted: false,
        },
        usingWorkspaceAsUserGroupUserGroupsWhere2: {
          isDeleted: false,
          id_IN: dedupedGroupIds,
        },
      },
      skip: !dedupedGroupIds || dedupedGroupIds.length === 0,
    });

  const wsGroupMapper = (groupData: WorkSpaceGroupsQuery) => {
    // Return all workspaces, not just the mapped groups from first workspace
    return groupData?.workSpaces || [];
  };

  const memoizedData = useMemo(() => (data ? wsGroupMapper(data) : undefined), [data]);

  return { data: memoizedData, loading, error };
}

export default useGetWSGroupByIdMultiple;
