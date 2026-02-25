import gql from "graphql-tag";

export const GET_FLOOR_PLAN = gql`
  query FloorPlans($where: MappedSpaceWhere, $floorPlansWhere2: FloorPlanWhere) @api(name: generalFacility) {
  floorPlans(where: $floorPlansWhere2) {
    planSpaceId
    mappedSpaces(where: $where) {
      coordinates
      id
      space {
        id
        name
      }
      sqft
      isDeleted
    }
  }
}
`;