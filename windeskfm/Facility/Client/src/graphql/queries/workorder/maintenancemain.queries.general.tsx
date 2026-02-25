import gql from "graphql-tag";

export const GET_MAINTENANCE_MAINS = gql`
  query MaintenanceMainNodes2(
    $maintenanceMainNodesWhere2: MaintenanceMainNodeWhere
    $maintenanceMainWhere2: MaintenanceMainWhere
    $options: MaintenanceMainNodeOptions
    $maintenanceMainAggregateWhere2: MaintenanceMainWhere
    $maintenanceMainOptions2: MaintenanceMainOptions
  ) @api(name: generalWorkspace) {
    maintenanceMainNodes(where: $maintenanceMainNodesWhere2, options: $options) {
      MaintenanceMain(where: $maintenanceMainWhere2, options: $maintenanceMainOptions2) {
        name
        key
        description
        id
        updatedAt
        createdAt
        endDate
        startDate
        FacilityStructures {
          willBeAppliedToFacilityStructures {
            facilityStructureOriginal
          }
        }
      }
      MaintenanceMainAggregate(where: $maintenanceMainAggregateWhere2) {
        count
      }
    }
  }
`;
