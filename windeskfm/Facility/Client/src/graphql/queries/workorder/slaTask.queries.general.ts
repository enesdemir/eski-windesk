import gql from "graphql-tag";

export const GET_SUBSLAS_BY_TASK_ID = gql`
query SubSlaInTask(
  $where: TaskGeneralWorkSpaceCurrrentStateConnectionWhere
  $subSlaConnectionWhere2: TaskGeneralSubSlaConnectionWhere
  $startStateConnectionWhere2: SubSlaStartStateConnectionWhere
  $endStateConnectionWhere2: SubSlaEndStateConnectionWhere
  $taskGeneralsWhere2: TaskGeneralWhere
  $currentStateConnectionWhere2: WorkSpaceWorkFlowStateCurrentStateConnectionWhere
  $calendarOfSubSlaConnectionWhere2: SubSlaCalendarOfSubSlaConnectionWhere
  $parentOfDayConnectionWhere2: SlaCalendarParentOfDayConnectionWhere
  $parentOfWorkingHourConnectionWhere2: DayParentOfWorkingHourConnectionWhere
  $subSlaExtendedTimeConnectionWhere2: SubSlaSubSlaExtendedTimeConnectionWhere
  $slaConnectionWhere2: TaskGeneralSlaConnectionWhere
  $blockStatesConnectionWhere2: SlaBlockStatesConnectionWhere
) @api(name: generalWorkspace){
  taskGenerals(where: $taskGeneralsWhere2) {
    id
    name
    timeZone
    canceledByRequester
    finished
    workSpaceCurrrentStateConnection(where: $where) {
      edges {
        node {
          id
          name
        }
        startDate
      }
    }
    subSlaConnection(where: $subSlaConnectionWhere2) {
      edges {
        subSlaStartDate
        subSlaEndDate
        blockStatesTime
        isDone
        isSucces
        realTime
        expectedEndTime
        delayPeriod
        node {
          id
          name
          time
          subSlaType
          startStateConnection(where: $startStateConnectionWhere2) {
            edges {
              node {
                id
                name
                currentStateConnection(where: $currentStateConnectionWhere2) {
                  edges {
                    startDate
                  }
                }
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
                name
                parentOfDayConnection(where: $parentOfDayConnectionWhere2) {
                  edges {
                    node {
                      code
                      parentOfWorkingHourConnection(where: $parentOfWorkingHourConnectionWhere2) {
                        edges {
                          node {
                            id
                            endTime
                            startTime
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          subSlaExtendedTimeConnection(where: $subSlaExtendedTimeConnectionWhere2) {
            edges {
              node {
                time
                deliveredTime
                id
                taskConnection {
                  edges {
                    node {
                      id
                      taskCode
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
    slaConnection(where: $slaConnectionWhere2) {
      edges {
        node {
          name
          blockStatesConnection (where: $blockStatesConnectionWhere2) {
            edges {
              node {
                id
                name
              }
            }
          }
        }
      }
    }
  }
}
`

export const GET_CURRENT_STATE_BY_TASK_ID = gql`
query CurrentState(
  $where: TaskGeneralWhere
  $workSpaceCurrrentStateConnectionWhere2: TaskGeneralWorkSpaceCurrrentStateConnectionWhere
) @api(name: generalWorkspace){
  taskGenerals(where: $where) {
    id
    name
    workSpaceCurrrentStateConnection(
      where: $workSpaceCurrrentStateConnectionWhere2
    ) {
      edges {
        node {
          id
          name
        }
      }
    }
  }
}
`





