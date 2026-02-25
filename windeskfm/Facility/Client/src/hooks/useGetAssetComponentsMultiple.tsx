import { useMemo } from "react";
import { useAppSelector } from "@/app/hook";
import { useGetComponentByIdQuery } from "@/graphql/queries/asset/componentById.queries.general.hooks";
import { GetComponentByIdQuery } from "@/graphql/types/asset.generalTypes";

function useGetAssetComponentsByIdMultiple(componentId: Array<number>) {
  const auth = useAppSelector((state) => state.auth);

  const { data, loading, error } = useGetComponentByIdQuery({
    variables: {
      where: {
        isDeleted: false,
        id_IN: componentId,
      },
      locatedInFacilityStructuresConnectionWhere2:{
        edge: {
          isDeleted: false,
        },
        node: {
          isDeleted: false,
        },
      }
    },
    skip: componentId !== undefined && componentId.length > 0 ? false : true,
  });

  const componentMapper = (componentData: GetComponentByIdQuery) => {
    const component = componentData.assetServerComponents.map((component) => {      
      return {
        id: component?.id,
        name: component?.name,
        spaceName: component?.locatedInFacilityStructuresConnection?.edges?.[0]?.node?.name,
        tagNumber : component?.tagNumber,
        description : component?.description
      };
    });
    return component;
  };

  const memoizedData = useMemo(() => (data ? componentMapper(data) : undefined), [data]);

  return { data: memoizedData, loading, error };
}

export default useGetAssetComponentsByIdMultiple;
