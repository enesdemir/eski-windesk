import gql from "graphql-tag";

export const GET_SLAS = gql`
  query ParentOfSlas(
    $where: SlaMainWhere
    $options: SlaOptions
    $parentOfSlasWhere2: SlaWhere
    $parentOfSlasAggregateWhere2: SlaWhere
    $blockStatesConnectionWhere2: SlaBlockStatesConnectionWhere
    $slaTypeConnectionWhere2: SlaSlaTypeConnectionWhere
    $serviceConnectionWhere2: SlaServiceConnectionWhere
    $importanceLevelConnectionWhere2: SlaImportanceLevelConnectionWhere
    $hysClassConnectionWhere2: SlaHysClassConnectionWhere
    $hdsClassConnectionWhere2: SlaHdsClassConnectionWhere
    $heClassConnectionWhere2: SlaHeClassConnectionWhere
    $areaClassConnectionWhere2: SlaAreaClassConnectionWhere
    $keClassConnectionWhere2: SlaKeClassConnectionWhere
    $kysClassConnectionWhere2: SlaKysClassConnectionWhere
    $kdsClassConnectionWhere2: SlaKdsClassConnectionWhere
    $penaltyEquationConnectionWhere2: SlaPenaltyEquationConnectionWhere
  ) @api(name: generalWorkspace) {
    slaMains(where: $where) {
      parentOfSlas(options: $options, where: $parentOfSlasWhere2) {
        id
        name
        # canExtendTime
        isActive
        parentOfWorkFlow {
          id
          name
          workFlowsParentOf {
            workSpacesParentOf {
              name
            }
          }
        }
        parentOfWorkFlow {
          workFlowsParentOf {
            workSpacesParentOf {
              id
            }
          }
        }
        # slaApproverConnection(where: $slaApproverConnectionWhere2) {
        #   edges {
        #     node {
        #       id
        #       name
        #     }
        #   }
        # }
        blockStatesConnection(where: $blockStatesConnectionWhere2) {
          edges {
            node {
              id
              name
            }
          }
        }

        categoryProtocolCode
        performanceParameter
        performanceParameterDescription
        performanceParameterTitle
        slaTypeConnection(where: $slaTypeConnectionWhere2) {
          edges {
            node {
              id
              name
              key
              code
            }
          }
        }
        serviceConnection(where: $serviceConnectionWhere2) {
          edges {
            node {
              id
              name
              key
              code
            }
          }
        }
        importanceLevelConnection(where: $importanceLevelConnectionWhere2) {
          edges {
            node {
              id
              name
              key
              code
            }
          }
        }
        hysClassConnection(where: $hysClassConnectionWhere2) {
          edges {
            node {
              id
              name
              key
              code
            }
          }
        }
        hdsClassConnection(where: $hdsClassConnectionWhere2) {
          edges {
            node {
              id
              name
              key
              code
            }
          }
        }
        heClassConnection(where: $heClassConnectionWhere2) {
          edges {
            node {
              id
              name
              key
              code
            }
          }
        }
        areaClassConnection(where: $areaClassConnectionWhere2) {
          edges {
            node {
              id
              name
              key
              code
            }
          }
        }
        keClassConnection(where: $keClassConnectionWhere2) {
          edges {
            node {
              id
              name
              key
              code
            }
          }
        }
        kysClassConnection(where: $kysClassConnectionWhere2) {
          edges {
            node {
              id
              name
              key
              code
            }
          }
        }
        kdsClassConnection(where: $kdsClassConnectionWhere2) {
          edges {
            node {
              id
              name
              key
              code
            }
          }
        }
        penaltyEquationConnection(where: $penaltyEquationConnectionWhere2) {
          edges {
            node {
              id
              name
              formulaType
            }
          }
        }
      }
      parentOfSlasAggregate(where: $parentOfSlasAggregateWhere2) {
        count
      }
    }
  }
`;
export const GET_SUBSLAS_BY_SLAID = gql`
  query SubSlas(
    $where: SlaWhere
    $subSlaWhere2: SubSlaWhere
    $subSlaAggregateWhere2: SubSlaWhere
    $startStateConnectionWhere2: SubSlaStartStateConnectionWhere
    $endStateConnectionWhere2: SubSlaEndStateConnectionWhere
    $calendarOfSubSlaConnectionWhere2: SubSlaCalendarOfSubSlaConnectionWhere
  ) @api(name: generalWorkspace) {
    slas(where: $where) {
      subSla(where: $subSlaWhere2) {
        name
        id
        key
        startStateConnection(where: $startStateConnectionWhere2) {
          edges {
            node {
              id
              name
            }
          }
        }
        endStateConnection(where: $endStateConnectionWhere2) {
          edges {
            node {
              id
              name
            }
          }
        }
        calendarOfSubSlaConnection(where: $calendarOfSubSlaConnectionWhere2) {
          edges {
            node {
              id
              name
            }
          }
        }
        time
        createdAt
        canExtendTime
        hasEscalation
        escalationTime
        subSlaType
      }
      subSlaAggregate(where: $subSlaAggregateWhere2) {
        count
      }
    }
  }
`;
export const GET_SLAS_BY_WORKFLOWID = gql`
  query SlasByWorkflow($where: WorkSpaceWorkFlowWhere, $slasWhere2: SlaWhere) @api(name: generalWorkspace) {
    workSpaceWorkFlowsConnection(where: $where) {
      edges {
        node {
          name
          slas {
            id
            name
          }
        }
      }
    }
  }
`;

export const GET_SLA_PENALTY_PARAMETERS = gql`
  query PenaltyParameters @api(name: generalWorkspace) {
    penaltyParameters {
      usageService
      serviceHDK
      biza
      createdAt
      updatedAt
      id
      key
    }
  }
`;
