import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const VirtualSpacesForPeriodDocument = gql`
    query VirtualSpacesForPeriod($where: VirtualSpaceWhere, $options: VirtualSpaceOptions, $periodWhere2: PeriodWhere, $periodOptions2: PeriodOptions, $personWhere2: PersonWhere, $personOptions2: PersonOptions) @api(name: generalSite) {
  virtualSpaces(where: $where, options: $options) {
    isDeleted
    referenceId
    uid
    Period(where: $periodWhere2, options: $periodOptions2) {
      name
      subNo
      uid
      endDate
      periodType
      Debt {
        amount
        dueDate
        uid
      }
      Person(where: $personWhere2, options: $personOptions2) {
        TCKN
        firstName
        lastName
        isDeleted
      }
    }
  }
}
    `;

/**
 * __useVirtualSpacesForPeriodQuery__
 *
 * To run a query within a React component, call `useVirtualSpacesForPeriodQuery` and pass it any options that fit your needs.
 * When your component renders, `useVirtualSpacesForPeriodQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useVirtualSpacesForPeriodQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      periodWhere2: // value for 'periodWhere2'
 *      periodOptions2: // value for 'periodOptions2'
 *      personWhere2: // value for 'personWhere2'
 *      personOptions2: // value for 'personOptions2'
 *   },
 * });
 */
export function useVirtualSpacesForPeriodQuery(baseOptions?: Apollo.QueryHookOptions<Types.VirtualSpacesForPeriodQuery, Types.VirtualSpacesForPeriodQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.VirtualSpacesForPeriodQuery, Types.VirtualSpacesForPeriodQueryVariables>(VirtualSpacesForPeriodDocument, options);
      }
export function useVirtualSpacesForPeriodLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.VirtualSpacesForPeriodQuery, Types.VirtualSpacesForPeriodQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.VirtualSpacesForPeriodQuery, Types.VirtualSpacesForPeriodQueryVariables>(VirtualSpacesForPeriodDocument, options);
        }
export type VirtualSpacesForPeriodQueryHookResult = ReturnType<typeof useVirtualSpacesForPeriodQuery>;
export type VirtualSpacesForPeriodLazyQueryHookResult = ReturnType<typeof useVirtualSpacesForPeriodLazyQuery>;
export type VirtualSpacesForPeriodQueryResult = Apollo.QueryResult<Types.VirtualSpacesForPeriodQuery, Types.VirtualSpacesForPeriodQueryVariables>;