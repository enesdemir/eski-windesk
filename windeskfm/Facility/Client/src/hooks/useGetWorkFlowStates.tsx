import { useMemo } from "react";
import { useAllWorkFlowStatesQuery } from "@/graphql/queries/workorder/workflow.queries.general.hooks";
import { AllWorkFlowStatesQuery } from "@/graphql/types/workorder.generalTypes";

function useGetWorkFlowStatesById(stateId: number) {
  const { data, loading, error } = useAllWorkFlowStatesQuery({
    variables: {
      where: {
        isDeleted: false,
        id: stateId,
      },
    },
    skip: stateId !== undefined ? false : true,
  });

  const userMapper = (stateData: AllWorkFlowStatesQuery) => {
    const state = stateData.workSpaceWorkFlowStates.map((stateItem) => {
      return {
        id: stateItem.id,
        name: stateItem.name,
      };
    });
    return state;
  };

  const memoizedData = useMemo(() => (data ? userMapper(data) : undefined), [data]);

  return { data: memoizedData, loading, error };
}

export default useGetWorkFlowStatesById;
