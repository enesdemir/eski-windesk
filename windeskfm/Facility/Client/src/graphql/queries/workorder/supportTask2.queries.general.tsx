import gql from "graphql-tag";

export const GET_SUPPORT_TASK_BY_ID = gql`
  query Supports2(
    $where: SupportWhere
    $supportTypeWhere2: SupportTypeWhere
    $prioritiyWhere2: PriorityWhere
    $responsibleUserConnectionWhere2: SupportMainResponsibleUserConnectionWhere
    $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere
    $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere
    $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere
  ) @api(name: generalWorkspace) {
    supports(where: $where) {
      WorkSpaceSupportMain {
        previewScheduler {
          planStartDate
          planEndDate
        }
        supportMains {
          name
          labels
          description
          id
          createdbyUsers {
            # userOriginal
            id
            referenceId
          }
          # responsibleUser {
          #   referenceId
          # }
          responsibleUserConnection(where: $responsibleUserConnectionWhere2) {
            edges {
              node {
                id
                referenceId
              }
            }
          }
          SupportType(where: $supportTypeWhere2) {
            language
            name
          }
          prioritiy(where: $prioritiyWhere2) {
            language
            name
          }
          Components {
            # willBeAppliedToComponents {
            #   componentOriginal
            # }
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
            # willBeAppliedToFacilityStructures {
            #   facilityStructureOriginal
            # }
            willBeAppliedToFacilityStructuresConnection(where: $willBeAppliedToFacilityStructuresConnectionWhere2) {
              edges {
                node {
                  id
                  referenceId
                }
              }
            }
          }
          Systems {
            # willBeAppliedToSystem {
            #   SystemOriginal
            # }
            willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
              edges {
                node {
                  id
                  referenceId
                }
              }
            }
          }
        }
      }
    }
  }
`;
