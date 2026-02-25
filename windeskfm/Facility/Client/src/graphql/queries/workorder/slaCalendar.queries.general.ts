import gql from "graphql-tag";
export const GET_SLA_CALENDAR = gql`
  query SlaCalendars(
    $options: SlaCalendarOptions
    $where: SlaCalendarWhere
    $parentOfWorkingHourConnectionWhere2: DayParentOfWorkingHourConnectionWhere
  ) @api(name: generalWorkspace) {
    slaCalendars {
      childOfSlaCalendarMain {
        parentOfSlaCalendar(options: $options, where: $where) {
          name
          description
          tag
          id
          parentOfDay {
            parentOfWorkingHourConnection(where: $parentOfWorkingHourConnectionWhere2) {
              edges {
                node {
                  startTime
                  endTime
                  startEndTime
                  id
                  isDeleted
                }
                id
              }
            }
            name
            code
            id
          }
        }
        parentOfSlaCalendarAggregate {
          count
        }
      }
    }
  }
`;
