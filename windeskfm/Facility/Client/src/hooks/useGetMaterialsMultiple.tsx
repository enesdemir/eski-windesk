import { useMemo } from "react";
import { useAppSelector } from "@/app/hook";
import { useSparesQuery } from "@/graphql/queries/asset/spare.queries.general.hooks";
import { ResourcesQuery, SparesQuery } from "@/graphql/types/asset.generalTypes";
import { useResourcesQuery } from "@/graphql/queries/asset/resource.queries.general.hooks";



function useGetSparesByIdMultiple(spareIds: Array<number>, language?: string) {
  const auth = useAppSelector((state) => state.auth);

  const { data:spareData, loading, error } = useSparesQuery({
    variables: {
      where: {
        isDeleted: false,
        id_IN: spareIds,
      },
      measurementUnitByMeasurementUnitsConnectionWhere2: {
        node: {
          isDeleted: false,
          ...(language && {language})
        },
        edge: {
          isDeleted: false
        }

      },
    },
    skip: spareIds !== undefined && spareIds.length > 0 ? false : true,
  });

  const spareMapper = (spareData: SparesQuery) => {
    const spare = spareData?.assetSpares?.map((spareItem) => {
      return {
        id: spareItem?.id,
        name: spareItem?.name,
        measurementName: spareItem?.assetTypeConnection?.edges?.[0]?.node?.measurementUnitByMeasurementUnitsConnection?.edges?.[0]?.node?.name
      };
    });
    return spare;
  };

  const memoizedData = useMemo(() => (spareData ? spareMapper(spareData) : undefined), [spareData]);

  return { data: memoizedData, loading, error };
}

export  { useGetSparesByIdMultiple};

function useGetResourcesByIdMultiple(resourceIds: Array<number>, language?: string) {
  const auth = useAppSelector((state) => state.auth);

  const { data:resourceData, loading, error } = useResourcesQuery({
    variables: {
      resourcesWhere2: {
        
        isDeleted: false,
        id_IN: resourceIds,
      },
      measurementUnitByMeasurementUnitsConnectionWhere2: {
        node: {
          isDeleted: false,
          ...(language && {language})
        },
        edge: {
          isDeleted: false
        }

      },
    },
    skip: resourceIds !== undefined && resourceIds.length > 0 ? false : true,
  });

  const resourceMapper = (resourceData: ResourcesQuery) => {
    const spare = resourceData?.resources?.map((resourceItem) => {
      return {
        id: resourceItem?.id,
        name: resourceItem?.name,
        measurementName: resourceItem?.assetTypeConnection?.edges?.[0]?.node?.measurementUnitByMeasurementUnitsConnection?.edges?.[0]?.node?.name
      };
    });
    return spare;
  };

  const memoizedData = useMemo(() => (resourceData ? resourceMapper(resourceData) : undefined), [resourceData]);

  return { data: memoizedData, loading, error };
}

export  {useGetResourcesByIdMultiple};
