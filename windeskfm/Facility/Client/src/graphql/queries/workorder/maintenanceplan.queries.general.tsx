import gql from "graphql-tag";

export const GET_MAINTENANCE_TYPES = gql`
  query MaintenanceTypes($where: MaintenanceTypeWhere) @api(name: generalWorkspace) {
    maintenanceTypes(where: $where) {
      canDelete
      canDisplay
      createdAt
      language
      owner
      key
      name
      code
      trId
      updatedAt
      isActive
      isDeleted
      id
      labels
    }
  }
`;

export const GET_MAINTENANCE_DOCUMENTS = gql`
  query WorkSpaceMaintenanceMains(
    $where: WorkSpaceMaintenanceMainWhere
    $documentsWhere2: DocumentWhere
    $imagesWhere2: ImageWhere
  ) @api(name: generalWorkspace) {
    workSpaceMaintenanceMains(where: $where) {
      id
      key
      images(where: $imagesWhere2) {
        url
        id
        name
      }
      documents(where: $documentsWhere2) {
        id
        url
        name
      }
    }
  }
`;

export const GET_MAINTENANCE_PLAN = gql`
  query MaintenanceMainNodesForPlan(
    $where: MaintenanceTypeWhere
    $maintenanceMainNodesWhere2: MaintenanceMainNodeWhere
    $maintenanceMainWhere2: MaintenanceMainWhere
    $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere
    $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere
    $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere
  ) @api(name: generalWorkspace) {
    maintenanceMainNodes(where: $maintenanceMainNodesWhere2) {
      MaintenanceMain(where: $maintenanceMainWhere2) {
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
        Systems {
          willBeAppliedToSystem {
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
        MaintenanceType(where: $where) {
          name
          language
          __typename
          trId
          updatedAt
          owner
          key
          code
          isDeleted
          isActive
          id
          labels
          canDelete
          canDisplay
          createdAt
        }
        WorkSpaceMaintenanceMains {
          key
          id
          workFlows {
            name
            id
            labels
          }
          __typename
          workSpaces {
            id
            name
            key
          }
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
        createdbyUsers {
          # userOriginal
          key
          referenceId
          __typename
        }

        responsibleUser {
          # userOriginal
          # nameOriginal
          key
          referenceId
          __typename
        }
        __typename
        woCategory
        scopeType
      }
      __typename
    }
  }
`;

export const GET_USERS = gql`
  query UserMains($where: UserMainWhere, $childsConnectionWhere2: UserMainChildsConnectionWhere)
  @api(name: generalWorkspace) {
    userMains(where: $where) {
      childsConnection(where: $childsConnectionWhere2) {
        edges {
          node {
            id
            key
            referenceId
            nameOriginal
          }
        }
      }
    }
  }
`;
