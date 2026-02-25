import { useRequestTypeByLazyQuery } from "@/graphql/queries/workorder/requestTypeBy.queries.general.hooks";


const useGetRequestTypesByWorkspaceIdsAndCodes = () => {
  const [fetchData] = useRequestTypeByLazyQuery();

  const fetchRequestTypes = async (ids: number[], codes: string[]) => {
    const {data} = await fetchData({
      variables: {
        workSpacesWhere2: {
          id_IN: ids,
        },
        requestTypeByConnectionWhere2: {
          edge: {
            isDeleted: false,
          },
          node: {
            isDeleted: false,
          }
        },
      },
    })

    const requestTypes = data?.workSpaces.map((workspace) => {
      return workspace.workSpaceEnvironments.requestTypeByConnection.edges.filter((edge) => {
        return codes.includes(edge.node.code);
      }).map((edge) => {
        return {
          ...edge.node,
          workspaceId: workspace.id,
        }
      })
    });

    return requestTypes?.flat();
  }

  return {
    fetchRequestTypes
  };
};

export default useGetRequestTypesByWorkspaceIdsAndCodes;
