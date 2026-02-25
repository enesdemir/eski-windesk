import gql from "graphql-tag";

export const GET_SUPPORT_TASKS_MAIN = gql`
  query SupportMain(
    $where: SupportMainWhere
    $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere
    $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere
    $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere
  ) @api(name: generalWorkspace) {
    supportMainNodes {
      SupportMain(where: $where) {
        id
        labels
        startDate
        endDate
        canDelete
        scopeType
        canDisplay
        createdAt
        description
        isActive
        isDeleted
        key
        name
        owner
        trId
        tags
        woCategory
        updatedAt
        FacilityStructures {
          # willBeAppliedToFacilityStructures {
          #   facilityStructureOriginal
          #   __typename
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
        Components {
          # willBeAppliedToComponents {
          #   componentOriginal
          #   __typename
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
        Systems {
          willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
            edges {
              node {
                id
                referenceId
              }
            }
          }
        }
        WorkSpaceSupportMains {
          workFlows {
            name
            labels
            id
          }
          supportMains {
            SupportType {
              name
            }
          }
          documents {
            id
            url
            labels
          }
          images {
            labels
            id
            url
          }
          name
          key
          id
        previewScheduler {
          id
          name
          planStartDate
          planEndDate
          recurrenceType
          dailyOccurrenceTime
          timeString
          CheckList {
            id
            name
          }
          subSchedule {
            id
            name
            oneTimeOccurrenceDateTime
          }
        }
        }
        prioritiy {
          name
          language
          __typename
          id
          labels
          isDeleted
          code
        }
        responsibleUser {
          # userOriginal
          # nameOriginal
          key
          referenceId
          __typename
        }
        SupportType {
          createdAt
          language
          name
          key
          id
          labels
          code
        }
      }
    }
  }
`;
