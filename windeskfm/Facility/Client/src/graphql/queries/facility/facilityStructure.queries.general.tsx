import gql from "graphql-tag";
export const GET_BUILDINGS = gql`
query GetBuildings($where: BuildingWhere, $options: BuildingOptions, $blocksOfBuildingConnectionWhere2: BuildingBlocksOfBuildingConnectionWhere, $floorsOfBuildingConnectionWhere2: BuildingFloorsOfBuildingConnectionWhere) @api(name: generalFacility){
  buildings(where: $where, options: $options) {
    id
    name
    key
    blocksOfBuildingConnection(where: $blocksOfBuildingConnectionWhere2) {
      totalCount
    }
    floorsOfBuildingConnection(where: $floorsOfBuildingConnectionWhere2) {
      totalCount
    }
  }
}
`;


export const GET_BUILDING = gql`
query GetBuilding($where: BuildingWhere, $blocksOfBuildingWhere2: BlockWhere, $floorsOfBuildingWhere2: FloorWhere) @api(name: generalFacility){
  buildings(where: $where) {
    id
    name
    key
    blocksOfBuilding(where: $blocksOfBuildingWhere2) {
      id
      name
      key
      floorsOfBlocksConnection {
        totalCount
      }
    }
    floorsOfBuilding(where: $floorsOfBuildingWhere2) {
      id
      name
      key
      spacesOfFloorsConnection {
        totalCount
      }
    }
  }
}
`;

export const GET_BLOCK = gql`
query GetBlock($where: BlockWhere, $floorsOfBlocksWhere2: FloorWhere, $spacesOfFloorsConnectionWhere2: FloorSpacesOfFloorsConnectionWhere) @api(name: generalFacility){
  blocks(where: $where) {
    id
    name
    key
    floorsOfBlocks(where: $floorsOfBlocksWhere2) {
      id
      name
      key
      spacesOfFloorsConnection(where: $spacesOfFloorsConnectionWhere2) {
        totalCount
      }
    }
  }
}
`;

export const GET_FLOOR = gql`
query GetFloor($where: FloorWhere, $spacesOfFloorsWhere2: SpaceWhere) @api(name: generalFacility){
  floors(where: $where) {
    spacesOfFloors(where: $spacesOfFloorsWhere2) {
      id
      name
      key
      blocked
      canRent
      grossArea
      netArea
      createdAt
      updatedOn
      statusByFacilityStatuses {
        name
        language
      }
      category{
        name
        language
      }
      mergedSpace {
        key
      }
      dividedSpaceInto {
        key
      }
    }
  }
}
`;

export const GET_SPACE = gql`
query GetSpace($where: SpaceWhere, $spacesConnectionWhere2: SpaceWhere, $options: SpaceOptions) @api(name: generalFacility){
  spaces(where: $where, options: $options) {
    id
    name
    key
    blocked
    canRent
    grossArea
    netArea
    createdAt
    updatedOn
    architecturalCode
    statusByFacilityStatuses {
      name
      language
    }
    category{
      name
      language
    }
    mergedSpace {
      key
    }
    dividedSpaceInto {
      key
    }
  }
  spacesConnection(where: $spacesConnectionWhere2) {
    totalCount
  }
}
`;