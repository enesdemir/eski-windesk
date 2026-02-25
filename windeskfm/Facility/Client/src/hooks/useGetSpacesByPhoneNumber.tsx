import { useMemo } from "react";
import { useLocationsQuery } from "@/graphql/queries/facility/getSpacesData.queries.general.hooks";
import { LocationsQuery } from "@/graphql/types/facility.generalTypes";
import { RoomsQuery } from "@/graphql/types/facility.generalTypes";

function useGetSpacesByPhoneNumber(phoneNumbers: Array<string>) {
  const { data, loading, error } = useLocationsQuery({
    variables: {
      where: { isDeleted: false, phoneNumbers_INCLUDES: phoneNumbers ? phoneNumbers.join(",") : undefined },
      floorOfSpaceWhere2: { isDeleted: false },
      blockOfFloorWhere2: { isDeleted: false },
      buildingOfBlockWhere2: { isDeleted: false },
      buildingOfFloorWhere2: { isDeleted: false },
    },
    skip:
      !phoneNumbers ||
      phoneNumbers.length === 0 ||
      phoneNumbers.some((num) => !num || num.trim() === "") ||
      (Array.isArray(phoneNumbers) && phoneNumbers.join("").trim() === ""),
  });

  const spaceMapper = (spaceData: LocationsQuery) => {
    return spaceData?.spaces?.map((spaceItem) => {
      const space = {
        id: spaceItem.id,
        key: spaceItem.key,
        name: spaceItem.name,
        labels: spaceItem.labels,
        architecturalCode: spaceItem.architecturalCode,
        architecturalName: spaceItem.architecturalName,
        code: spaceItem.code,
      };

      const floor = spaceItem.floorOfSpace?.[0]
        ? {
            id: spaceItem.floorOfSpace[0].id,
            key: spaceItem.floorOfSpace[0].key,
            name: spaceItem.floorOfSpace[0].name,
            labels: spaceItem.floorOfSpace[0].labels,
            blockOfFloor: spaceItem.floorOfSpace[0].blockOfFloor,
            buildingOfFloor: spaceItem.floorOfSpace[0].buildingOfFloor,
          }
        : null;

      const block =
        floor && floor.blockOfFloor?.[0]
          ? {
              id: floor.blockOfFloor[0].id,
              key: floor.blockOfFloor[0].key,
              name: floor.blockOfFloor[0].name,
              labels: floor.blockOfFloor[0].labels,
              buildingOfBlock: floor.blockOfFloor[0].buildingOfBlock,
            }
          : null;

      const building =
        block && block.buildingOfBlock?.[0]
          ? {
              id: block.buildingOfBlock[0].id,
              key: block.buildingOfBlock[0].key,
              name: block.buildingOfBlock[0].name,
              labels: block.buildingOfBlock[0].labels,
            }
          : floor && floor.buildingOfFloor?.[0]
            ? {
                id: floor.buildingOfFloor[0].id,
                key: floor.buildingOfFloor[0].key,
                name: floor.buildingOfFloor[0].name,
                labels: floor.buildingOfFloor[0].labels,
              }
            : null;

      return { space, floor, block, building };
    });
  };

  const memoizedData = useMemo(() => (data ? spaceMapper(data) : undefined), [data]);

  return {
    data: memoizedData,
    loading,
    error,
  };
}

export default useGetSpacesByPhoneNumber;
