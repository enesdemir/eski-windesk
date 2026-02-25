import gql from "graphql-tag";

export const GET_MAINTENANCE_PLANNINGS = gql`
  query MaintenanceMainNodes(
    $where: MaintenanceTypeWhere
    $maintenanceMainNodesWhere2: MaintenanceMainNodeWhere
    $maintenanceMainWhere2: MaintenanceMainWhere
    $statusConnectionWhere2: MaintenanceMainStatusConnectionWhere
    $options: MaintenanceMainNodeOptions
    $maintenanceMainAggregateWhere2: MaintenanceMainWhere
    $maintenanceMainOptions2: MaintenanceMainOptions
    $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere
    $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere
    $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere
  ) @api(name: generalWorkspace) {
    maintenanceMainNodes(where: $maintenanceMainNodesWhere2, options: $options) {
      MaintenanceMain(where: $maintenanceMainWhere2, options: $maintenanceMainOptions2) {
        name
        key
        description
        id
        labels
        updatedAt
        createdAt
        endDate
        startDate
        tags
        Systems {
          willBeAppliedToSystem {
            name
            labels
            key
            id
            referenceId
          }
          willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
            edges {
              node {
                id
                referenceId
              }
            }
          }
        }
        Components {
          willBeAppliedToComponentsConnection(where: $willBeAppliedToComponentsConnectionWhere2) {
            edges {
              node {
                id
                referenceId
              }
            }
          }
        }
        FacilityStructures {
          willBeAppliedToFacilityStructuresConnection(where: $willBeAppliedToFacilityStructuresConnectionWhere2) {
            edges {
              node {
                id
                referenceId
              }
            }
          }
        }
        # WorkSpaceMaintenanceMains {
        #   workFlows {
        #     name
        #   }
        # }
        # FacilityStructures {
        #   willBeAppliedToFacilityStructures {
        #     facilityStructureOriginal
        #   }
        # }
        # Components {
        #   willBeAppliedToComponents {
        #     componentOriginal
        #   }
        # }
        # Systems {
        #   willBeAppliedToSystem {
        #     SystemOriginal
        #   }
        # }
        MaintenanceType(where: $where) {
          name
          language
        }
        WorkSpaceMaintenanceMains {
          key
          id
          workFlows {
            name
          }
          previewScheduler {
            startDate
            endDate
           }
        }
        prioritiy {
          name
          language
        }
        createdbyUsers {
          # userOriginal

          key
          referenceId
        }
        StatusConnection(where: $statusConnectionWhere2) {
          edges {
            node {
              code
              name
            }
          }
        }
        responsibleUser {
          # userOriginal
          # nameOriginal
          key
          referenceId
        }
      }
      MaintenanceMainAggregate(where: $maintenanceMainAggregateWhere2) {
        count
      }
    }
  }
`;
