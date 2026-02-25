import gql from "graphql-tag";

export const GET_MAINTENANCE_TASKS = gql`
  query Maintenances(
    $where: MaintenanceWhere
    $maintenanceTypeWhere2: MaintenanceTypeWhere
    $prioritiyWhere2: PriorityWhere
    $responsibleUserConnectionWhere2: MaintenanceMainResponsibleUserConnectionWhere
    $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere
    $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere
    $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere
  ) @api(name: generalWorkspace) {
    maintenances(where: $where) {
      WorkSpaceMaintenanceMain {
        previewScheduler {
          planStartDate
          planEndDate
        }
        maintenanceMains {
          name
          description
          labels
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
          MaintenanceType(where: $maintenanceTypeWhere2) {
            language
            name
          }
          prioritiy(where: $prioritiyWhere2) {
            name
            language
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
        }
      }
    }
  }
`;

export const GET_MAINTENANCE_TASKS_SCOPES_AND_CHECK_ITEMS = gql`
  query MaintenancesTask(
    $where: MaintenanceWhere
    $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere
    $checkListValueWhere3: CheckListValueWhere
    $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere
    $checkListValueWhere4: CheckListValueWhere
    $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere
    $checkListValueWhere2: CheckListValueWhere
  ) @api(name: generalWorkspace) {
    maintenances(where: $where) {
      id
      MaintenancePlan {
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
                id
                referenceId
                CheckListValue(where: $checkListValueWhere3) {
                  createdAt
                  Technician {
                    id
                    referenceId
                  }
                }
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
                id
                referenceId
                CheckListValue(where: $checkListValueWhere4) {
                  createdAt
                  Technician {
                    id
                    referenceId
                  }
                }
              }
            }
          }
        }
        Systems {
          willBeAppliedToSystem {
            CheckListValue {
              createdAt
              Technician {
                userOriginal
              }
            }
            SystemOriginal
            id
          }
          willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
            edges {
              node {
                id
                referenceId
                CheckListValue(where: $checkListValueWhere2) {
                  createdAt
                  Technician {
                    id
                    referenceId
                  }
                }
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

export const GET_MAINTENANCE_TASKS_SCOPE_CHECKLISTS_STATUS = gql`
  query CheckListValue(
    $where: MaintenanceWhere
    $statusConnectionWhere2: CheckListValueStatusConnectionWhere
    $effortOfUsersConnectionWhere2: EffortEffortOfUsersConnectionWhere
  ) @api(name: generalWorkspace) {
    maintenances(where: $where) {
      CheckListValue {
        id
        Component {
          id
          referenceId
        }
        FacilityStructure {
          id
          referenceId
        }
        System {
          id
          referenceId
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
          id
        }
        Image {
          name
          url
          id
        }
      }
    }
  }
`;

export const GET_MAINTENANCE_TASK_CHEKCLIST_VALUE = gql`
  query CheckListValues($where: CheckListValueWhere) @api(name: generalWorkspace) {
    checkListValues(where: $where) {
      id
    }
  }
`;

export const GET_CHECKLIST_INPUT_VALUES = gql`
  query CheckListValuesInputValues(
    $where: CheckListValueWhere
    $documentWhere2: DocumentWhere
    $imageWhere2: ImageWhere
    $imageConnectionWhere2: CheckItemValueImageConnectionWhere
    $documentConnectionWhere2: CheckItemValueDocumentConnectionWhere
    $checkItemConnectionWhere2: CheckItemValueCheckItemConnectionWhere
  ) @api(name: generalWorkspace) {
    checkListValues(where: $where) {
      id
      Image(where: $imageWhere2) {
        url
        name
        id
      }
      Document(where: $documentWhere2) {
        url
        name
        id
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
              url
              key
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

export const GET_CHECKLIST_ID_LABELS_KEY = gql`
  query CheckListValuesGetCheckListCred($where: CheckListValueWhere) @api(name: generalWorkspace) {
    checkListValues(where: $where) {
      id
      labels
      key
    }
  }
`;

export const GET_CHECK_ITEM_DOCS = gql`
  query CheckItemValue($where: CheckItemValueWhere, $documentWhere2: DocumentWhere, $imageWhere2: ImageWhere)
  @api(name: generalWorkspace) {
    checkItemValues(where: $where) {
      id
      Image(where: $imageWhere2) {
        url
        name
        id
      }
      Document(where: $documentWhere2) {
        url
        name
        id
      }
    }
  }
`;

export const GET_CHECK_LIST_USED_SPARE_PARTS = gql`
  query UsedSpareConnection($where: CheckListValueWhere) @api(name: generalWorkspace) {
    maintenances {
      CheckListValue(where: $where) {
        UsedSpareConnection {
          edges {
            amount
            node {
              name
            }
            id
          }
        }
        id
      }
    }
  }
`;

export const GET_CHECK_LIST_REQUESTED_SPARES = gql`
  query CheckListValueMaterialRequest($where: CheckListValueWhere, $maintenancesWhere2: MaintenanceWhere)
  @api(name: generalWorkspace) {
    maintenances(where: $maintenancesWhere2) {
      CheckListValue(where: $where) {
        RequestedMaterial {
          name
          requestedspareofSparesConnection {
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

export const GET_SCOPES_COMPLETION_TIME = gql`
  query CheckListValueCompletionTime(
    $checkListValueWhere2: CheckListValueWhere
    $statusConnectionWhere2: CheckListValueStatusConnectionWhere
    $where: MaintenanceWhere
  ) @api(name: generalWorkspace) {
    maintenances(where: $where) {
      CheckListValue(where: $checkListValueWhere2) {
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
        completionTime
      }
    }
  }
`;
