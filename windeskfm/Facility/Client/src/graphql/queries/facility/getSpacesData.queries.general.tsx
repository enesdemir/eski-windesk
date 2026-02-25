import gql from "graphql-tag";

export const GET_SPACES_DATA = gql`
  query Buildings($where: SpaceWhere, $options: SpaceOptions) @api(name: generalFacility) {
    buildings {
      id
      name
      key
      blocksOfBuilding {
        name
        id
        key
        floorsOfBlocks {
          id
          key
          name
          spacesOfFloors(where: $where, options: $options) {
            name
            key
            id
          }
        }
      }
      floorsOfBuilding {
        id
        key
        name
        spacesOfFloors(where: $where) {
          name
          key
          id
        }
      }
    }
  }
`;

export const GET_LOCATIONS = gql`
  query Locations(
    $where: SpaceWhere
    $floorOfSpaceWhere2: FloorWhere
    $blockOfFloorWhere2: BlockWhere
    $buildingOfBlockWhere2: BuildingWhere
    $buildingOfFloorWhere2: BuildingWhere
  ) @api(name: generalFacility) {
    spaces(where: $where) {
      id
      name
      key
      labels
      architecturalCode
      architecturalName
      code
      floorOfSpace(where: $floorOfSpaceWhere2) {
        id
        name
        key
        labels
        blockOfFloor(where: $blockOfFloorWhere2) {
          id
          name
          key
          labels
          buildingOfBlock(where: $buildingOfBlockWhere2) {
            id
            name
            key
            labels
          }
        }
        buildingOfFloor(where: $buildingOfFloorWhere2) {
          id
          name
          key
          labels
        }
      }
    }
  }
`;

export const GET_SPACES_WITH_DETAILS = gql`
  query Rooms(
    $where: SpaceWhere
    $floorOfSpaceWhere2: FloorWhere
    $blockOfFloorWhere2: BlockWhere
    $buildingOfBlockWhere2: BuildingWhere
    $buildingOfFloorWhere2: BuildingWhere
    $categoryConnectionWhere2: SpaceCategoryConnectionWhere
    $statusByFacilityStatusesConnectionWhere2: SpaceStatusByFacilityStatusesConnectionWhere
    $options: SpaceOptions
  ) @api(name: generalFacility) {
    spaces(where: $where, options: $options) {
      id
      name
      key
      labels
      grossArea
      netArea
      usableHeight
      architecturalCode
      architecturalName
      code
      categoryConnection(where: $categoryConnectionWhere2) {
        edges {
          node {
            name
          }
        }
      }
      floorOfSpace(where: $floorOfSpaceWhere2) {
        id
        name
        key
        labels
        blockOfFloor(where: $blockOfFloorWhere2) {
          id
          name
          key
          labels
          buildingOfBlock(where: $buildingOfBlockWhere2) {
            id
            name
            key
            labels
          }
        }
        buildingOfFloor(where: $buildingOfFloorWhere2) {
          id
          name
          key
          labels
        }
      }
      statusByFacilityStatusesConnection(where: $statusByFacilityStatusesConnectionWhere2) {
        edges {
          node {
            name
            code
          }
        }
      }
    }
  }
`;
export const GET_SPACES = gql`
  query Spaces($where: SpaceWhere, $options: SpaceOptions) {
    spaces(where: $where, options: $options) {
      code
      name
    }
  }
`;
