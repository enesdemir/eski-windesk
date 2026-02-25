import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const PeriodsDocument = gql`
    query Periods($where: PeriodWhere, $options: PeriodOptions) @api(name: generalSite) {
  periods(where: $where, options: $options) {
    name
    startDate
    uid
    subNo
    endDate
    periodType
    createdAt
    space {
      name
      uid
      referenceId
    }
    Person {
      email
      TCKN
      firstName
      lastName
      uid
      phone
    }
    PersonConnection {
      totalCount
    }
  }
}
    `;

/**
 * __usePeriodsQuery__
 *
 * To run a query within a React component, call `usePeriodsQuery` and pass it any options that fit your needs.
 * When your component renders, `usePeriodsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePeriodsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function usePeriodsQuery(baseOptions?: Apollo.QueryHookOptions<Types.PeriodsQuery, Types.PeriodsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.PeriodsQuery, Types.PeriodsQueryVariables>(PeriodsDocument, options);
      }
export function usePeriodsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.PeriodsQuery, Types.PeriodsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.PeriodsQuery, Types.PeriodsQueryVariables>(PeriodsDocument, options);
        }
export type PeriodsQueryHookResult = ReturnType<typeof usePeriodsQuery>;
export type PeriodsLazyQueryHookResult = ReturnType<typeof usePeriodsLazyQuery>;
export type PeriodsQueryResult = Apollo.QueryResult<Types.PeriodsQuery, Types.PeriodsQueryVariables>;