import gql from "graphql-tag";
export const GET_ALL_FACILITY_OPERATION = gql`
query FacilityOperationsMains($where: FacilityOperationsMainWhere, $parentOfFacilityOperationsWhere2: FacilityOperationWhere) @api(name: generalFacility) {
  facilityOperationsMains(where: $where) {
    parentOfFacilityOperations(where: $parentOfFacilityOperationsWhere2) {
      name
      operation_type
      key
      isDone
      createdAt
      updatedAt
    }
  }
}
`;


export const GET_DIVIDED_FACILITY_OPERATION = gql`
query DivideOperations($where: DivideOperationWhere, $changedComponentsConnectionWhere2: DivideOperationChangedComponentsConnectionWhere) @api(name: generalFacility) {
  divideOperations(where: $where) {
    key
    isDone
    createdAt
    updatedAt
    isComponentsChanged
    new_space_codes
    operation_type
    name
    divided_space_code
    changedComponentsConnection(where: $changedComponentsConnectionWhere2) {
      edges {
        node {
          isDeleted
          isDesigoComponent
          key
          tagNumber
        }
        newSpaceCode
        isDeleted
      }
    }
  }
}
`;