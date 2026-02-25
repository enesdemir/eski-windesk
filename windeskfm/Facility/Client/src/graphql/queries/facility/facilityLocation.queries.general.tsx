import gql from "graphql-tag";

export const GET_FACILITY_LOCATION = gql`
  query LOCATION(
    $blocksWhere: BlockWhere
    $buildingsWhere: BuildingWhere
    $floorswhere: FloorWhere
    $spaceswhere: SpaceWhere
    $zoneswhere: ZoneWhere
    $jointSpaceswhere: JointSpaceWhere
    $wareHouseswhere: WareHouseWhere
  ) @api(name: generalFacility) {
    blocks(where: $blocksWhere) {
      id
      name
    }
    buildings(where: $buildingsWhere) {
      id
      name
    }
    floors(where: $floorswhere) {
      id
      name
    }
    spaces(where: $spaceswhere) {
      id
      name
      createdByContacts {
        givenName
      }
    }
    zones(where: $zoneswhere) {
      id
      name
    }
    jointSpaces(where: $jointSpaceswhere) {
      id
      name
    }
    wareHouses(where: $wareHouseswhere) {
      id
      name
    }
  }
`;
