import gql from "graphql-tag";

export const GET_SPACES = gql`
  query GetSpaces($where: SpaceWhere) @api(name: generalFacility) {
    spaces(where: $where) {
      id
      key
      name
      netArea
      floorOfSpace {
        name
        key
        id
        blockOfFloor {
          name
          id
          key
          buildingOfBlock {
            name
            address
            id
            key
          }
        }
      }
    }
  }
`;
