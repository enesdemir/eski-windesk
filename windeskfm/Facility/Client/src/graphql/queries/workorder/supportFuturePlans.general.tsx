import gql from "graphql-tag";

export const GET_SUPPORT_FUTURE_PLANS = gql`
  query SupportFuturePlans($where: WorkSpaceSupportMainWhere) @api(name: generalWorkspace) {
    workSpaceSupportMains(where: $where) {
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

export const GET_SUPPORT_SCOPES = gql`
  query supportScopes($where: SupportMainWhere) @api(name: generalWorkspace) {
    supportMains(where: $where) {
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

export const GET_SUPPORT_UPCOMING_PLANS = gql`
  query SupportUpcomingPlans($where: WorkSpaceSupportMainWhere, $taskSchedulerWhere2: WorkSpaceSupportMainTaskSchedulerConnectionWhere)
  @api(name: generalWorkspace) {
    workSpaceSupportMains(where: $where) {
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
