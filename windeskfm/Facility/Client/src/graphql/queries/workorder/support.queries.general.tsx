import gql from "graphql-tag";

export const GET_SUPPORT_PLANNINGS = gql`
  query SupportMainNodes(
    $where: SupportTypeWhere
    $supportMainNodesWhere2: SupportMainNodeWhere
    $supportMainWhere2: SupportMainWhere
    $statusConnectionWhere2: SupportMainStatusConnectionWhere
    $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere
    $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere
    $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere
  ) @api(name: generalWorkspace) {
    supportMainNodes(where: $supportMainNodesWhere2) {
      SupportMain(where: $supportMainWhere2) {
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

        SupportType(where: $where) {
          name
          language
        }
        WorkSpaceSupportMains {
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
        scopeType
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
    }
  }

  query WorkSpaceSupportMains(
    $where: WorkSpaceSupportMainWhere
    $imagesWhere2: ImageWhere
    $documentsWhere2: DocumentWhere
  ) @api(name: generalWorkspace) {
    workSpaceSupportMains(where: $where) {
      name
      id
      images(where: $imagesWhere2) {
        name
        id
        url
      }
      documents(where: $documentsWhere2) {
        name
        id
        url
      }
    }
  }
`;
