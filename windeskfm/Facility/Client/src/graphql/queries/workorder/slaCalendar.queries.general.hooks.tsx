import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SlaCalendarsDocument = gql`
    query SlaCalendars($options: SlaCalendarOptions, $where: SlaCalendarWhere, $parentOfWorkingHourConnectionWhere2: DayParentOfWorkingHourConnectionWhere) @api(name: generalWorkspace) {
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

/**
 * __useSlaCalendarsQuery__
 *
 * To run a query within a React component, call `useSlaCalendarsQuery` and pass it any options that fit your needs.
 * When your component renders, `useSlaCalendarsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSlaCalendarsQuery({
 *   variables: {
 *      options: // value for 'options'
 *      where: // value for 'where'
 *      parentOfWorkingHourConnectionWhere2: // value for 'parentOfWorkingHourConnectionWhere2'
 *   },
 * });
 */
export function useSlaCalendarsQuery(baseOptions?: Apollo.QueryHookOptions<Types.SlaCalendarsQuery, Types.SlaCalendarsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SlaCalendarsQuery, Types.SlaCalendarsQueryVariables>(SlaCalendarsDocument, options);
      }
export function useSlaCalendarsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SlaCalendarsQuery, Types.SlaCalendarsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SlaCalendarsQuery, Types.SlaCalendarsQueryVariables>(SlaCalendarsDocument, options);
        }
export type SlaCalendarsQueryHookResult = ReturnType<typeof useSlaCalendarsQuery>;
export type SlaCalendarsLazyQueryHookResult = ReturnType<typeof useSlaCalendarsLazyQuery>;
export type SlaCalendarsQueryResult = Apollo.QueryResult<Types.SlaCalendarsQuery, Types.SlaCalendarsQueryVariables>;