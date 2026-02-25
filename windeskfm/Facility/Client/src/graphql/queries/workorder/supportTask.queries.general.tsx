import gql from "graphql-tag";

// export const GET_MAINTENANCE_TASKS = gql`
//   query Maintenances(
//     $where: MaintenanceWhere
//     $maintenanceTypeWhere2: MaintenanceTypeWhere
//     $prioritiyWhere2: MaintenancePrioritiyWhere
//   ) @api(name: generalWorkspace) {
//     maintenances(where: $where) {
//       preveiw {
//         WorkSpaceMaintenanceMain {
//           previewScheduler {
//             planStartDate
//             planEndDate
//           }
//           maintenanceMains {
//             name
//             description
//             labels
//             id
//             createdbyUsers {
//               userOriginal
//             }
//             MaintenanceType(where: $maintenanceTypeWhere2) {
//               language
//               name
//             }
//             prioritiy(where: $prioritiyWhere2) {
//               name
//               language
//             }

//             Components {
//               willBeAppliedToComponents {
//                 componentOriginal
//               }
//             }
//             Systems {
//               willBeAppliedToSystem {
//                 SystemOriginal
//               }
//             }
//             FacilityStructures {
//               willBeAppliedToFacilityStructures {
//                 facilityStructureOriginal
//               }
//             }
//           }
//         }
//       }
//     }
//   }
// `;

export const GET_SUPPORT_TASKS_SCOPES_AND_CHECK_ITEMS = gql`
  query Supports(
    $where: SupportWhere
    $checkListValueWhere2: CheckListValueWhere
    $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere
    $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere
    $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere
    $checkListValueWhere3: CheckListValueWhere
    $checkListValueWhere4: CheckListValueWhere
    $checkListValueWhere5: CheckListValueWhere
  ) @api(name: generalWorkspace) {
    supports(where: $where) {
      id
      SupportPlan {
        Components {
          # willBeAppliedToComponents {
          #   CheckListValue(where: $checkListValueWhere2) {
          #     createdAt
          #     Technician {
          #       userOriginal
          #     }
          #   }
          #   componentOriginal
          #   id
          # }
          willBeAppliedToComponentsConnection(where: $willBeAppliedToComponentsConnectionWhere2) {
            edges {
              node {
                CheckListValue(where: $checkListValueWhere3) {
                  createdAt
                  Technician {
                    id
                    referenceId
                  }
                }
                id
                referenceId
              }
            }
          }
        }
        FacilityStructures {
          # willBeAppliedToFacilityStructures {
          #   CheckListValue {
          #     createdAt
          #     Technician {
          #       userOriginal
          #     }
          #   }
          #   facilityStructureOriginal
          #   id
          # }
          willBeAppliedToFacilityStructuresConnection(where: $willBeAppliedToFacilityStructuresConnectionWhere2) {
            edges {
              node {
                CheckListValue(where: $checkListValueWhere4) {
                  createdAt
                  Technician {
                    id
                    referenceId
                  }
                }
                id
                referenceId
              }
            }
          }
        }
        Systems {
          # willBeAppliedToSystem {
          #   CheckListValue {
          #     createdAt
          #     Technician {
          #       userOriginal
          #     }
          #   }
          #   SystemOriginal
          #   id
          # }
          willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
            edges {
              node {
                CheckListValue(where: $checkListValueWhere5) {
                  createdAt
                  Technician {
                    id
                    referenceId
                  }
                }
                id
                referenceId
              }
            }
          }
        }
      }
      SubSchedule {
        parentSchedule {
          CheckList {
            name
            id
            hasRegulations {
              name
              id
              description
            }
            includesOfCheckItems {
              id
              name
              inputType
              labels
              photoRequired
              description
              isRequired
              documentRequired
              sortUUID
            }
            checkItemOrder
          }
        }
      }
    }
  }
`;

export const GET_SUPPORT_TASKS_SCOPE_CHECKLISTS_STATUS = gql`
  query CheckListValueSupport(
    $where: SupportWhere
    $statusConnectionWhere2: CheckListValueStatusConnectionWhere
    $effortOfUsersConnectionWhere2: EffortEffortOfUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    supports(where: $where) {
      CheckListValue {
        id
        Component {
          id
        }
        FacilityStructure {
          id
        }
        System {
          id
        }
        StatusConnection(where: $statusConnectionWhere2) {
          edges {
            node {
              code
            }
          }
        }
        Effort {
          description
          effortDuration
          startDate
          endDate
          effortType
          effortOfUsersConnection(where: $effortOfUsersConnectionWhere2) {
            edges {
              node {
                id
                referenceId
              }
            }
          }
        }
        Document {
          url
          name
        }
        Image {
          name
          url
        }
      }
    }
  }
`;

export const GET_SUPPORT_TASK_CHEKCLIST_VALUE = gql`
  query CheckListValuesSupport($where: CheckListValueWhere) @api(name: generalWorkspace) {
    checkListValues(where: $where) {
      id
    }
  }
`;

//---------------get check item values----------------
export const GET_CHECKLIST_INPUT_VALUES = gql`
  query CheckListValuesInputValuesSupport(
    $where: CheckListValueWhere
    $documentWhere2: DocumentWhere
    $imageWhere2: ImageWhere
    $imageConnectionWhere2: CheckItemValueImageConnectionWhere
    $documentConnectionWhere2: CheckItemValueDocumentConnectionWhere
    $checkItemConnectionWhere2: CheckItemValueCheckItemConnectionWhere
  ) @api(name: generalWorkspace) {
    checkListValues(where: $where) {
      id
      Image {
        url
        name
      }
      Document {
        url
        name
      }
      CheckItemValue {
        inputValueParsed
        ImageConnection(where: $imageConnectionWhere2) {
          edges {
            node {
              id
              key
              url
            }
          }
        }
        DocumentConnection(where: $documentConnectionWhere2) {
          edges {
            node {
              id
              key
              url
            }
          }
        }
        CheckItemConnection(where: $checkItemConnectionWhere2) {
          edges {
            node {
              id
            }
          }
        }
      }
    }
  }
`;

// export const GET_CHECKLIST_ID_LABELS_KEY = gql`
//   query CheckListValuesGetCheckListCred($where: CheckListValueWhere) @api(name: generalWorkspace) {
//     checkListValues(where: $where) {
//       id
//       labels
//       key
//     }
//   }
// `;

// export const GET_CHECK_ITEM_DOCS = gql`
//   query CheckItemValue($where: CheckItemValueWhere) @api(name: generalWorkspace) {
//     checkItemValues(where: $where) {
//       id
//       Image {
//         url
//         name
//       }
//       Document {
//         url
//         name
//       }
//     }
//   }
// `;

export const GET_CHECK_LIST_USED_SPARE_PARTS = gql`
  query UsedResources(
    $where: WorkSpaceMainWhere
    $parentOfWorkSpacesConnectionWhere2: WorkSpaceMainParentOfWorkSpacesConnectionWhere
    $tasksConnectionWhere2: WorkSpaceTasksConnectionWhere
    $checklistsConnectionWhere2: TaskGeneralChecklistsConnectionWhere
    $usedResourcesConnectionWhere2: CheckListValueUsedResourcesConnectionWhere
  ) @api(name: generalWorkspace) {
    workSpaceMains(where: $where) {
      parentOfWorkSpacesConnection(where: $parentOfWorkSpacesConnectionWhere2) {
        edges {
          node {
            tasksConnection(where: $tasksConnectionWhere2) {
              edges {
                node {
                  name
                  checklistsConnection(where: $checklistsConnectionWhere2) {
                    edges {
                      node {
                        UsedResourcesConnection(where: $usedResourcesConnectionWhere2) {
                          edges {
                            amount
                            node {
                              referenceId
                              name
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

export const GET_CHECK_LIST_REQUESTED_RESOURCES = gql`
  query CheckListValueResourceRequest($where: CheckListValueWhere, $supportsWhere2: SupportWhere)
  @api(name: generalWorkspace) {
    supports(where: $supportsWhere2) {
      CheckListValue(where: $where) {
        RequestedMaterial {
          name
          requestedResourcesOfConnection {
            edges {
              amount
              node {
                name
              }
            }
          }
        }
      }
    }
  }
`;
