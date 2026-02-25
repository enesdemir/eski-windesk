import gql from "graphql-tag";

export const GET_MAINTENANCE_FUTURE_PLANS = gql`
  query MaintenanceFuturePlans($where: WorkSpaceMaintenanceMainWhere) @api(name: generalWorkspace) {
    workSpaceMaintenanceMains(where: $where) {
      name
      id
      previewSchedulerConnection {
        edges {
          id
          # dateTime
          node {
            CheckList {
              id
              labels
              name
            }
          }
        }
      }
    }
  }
`;

export const GET_MAINTENANCE_SCOPES = gql`
  query maintenanceScopes($where: MaintenanceMainWhere) @api(name: generalWorkspace) {
    maintenanceMains(where: $where) {
      scopeType
      Components {
        willBeAppliedToComponents {
          componentOriginal
        }
      }
      FacilityStructures {
        willBeAppliedToFacilityStructures {
          facilityStructureOriginal
        }
      }
      Systems {
        willBeAppliedToSystem {
          SystemOriginal
        }
      }
    }
  }
`;

export const GET_MAINTENANCE_UPCOMING_PLANS = gql`
  query MaintenanceUpcomingPlans(
  $where: WorkSpaceMaintenanceMainWhere
  $taskSchedulerWhere2: WorkSpaceMaintenanceMainTaskSchedulerConnectionWhere
)
@api(name: generalWorkspace)
 {
  workSpaceMaintenanceMains(where: $where) {
    name
    id
    TaskSchedulerConnection(where: $taskSchedulerWhere2) {
      edges {
        dateTime
        node {
          id
          Status {
            name
          }
          oneTimeOccurrenceDateTime
          parentSchedule {
            CheckList {
              id
              labels
              name
            }
          }
        }
      }
    }
  }
}
`;
