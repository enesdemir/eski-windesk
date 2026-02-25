import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const VirtualUsersDocument = gql`
    query VirtualUsers($where: VirtualUserWhere) @api(name: generalSite) {
  virtualUsers(where: $where) {
    person {
      period {
        space {
          Site {
            city
            cityCode
            name
            street
            postalCode
            country
            avenue
            Address {
              street
              doorNumber
              city
              country
            }
            doorNumber
            ownerShipStartDate
            district
          }
        }
        startDate
        name
        endDate
        subNo
        Debt {
          dueDate
          amount
        }
      }
      personType
    }
  }
}
    `;

/**
 * __useVirtualUsersQuery__
 *
 * To run a query within a React component, call `useVirtualUsersQuery` and pass it any options that fit your needs.
 * When your component renders, `useVirtualUsersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useVirtualUsersQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useVirtualUsersQuery(baseOptions?: Apollo.QueryHookOptions<Types.VirtualUsersQuery, Types.VirtualUsersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.VirtualUsersQuery, Types.VirtualUsersQueryVariables>(VirtualUsersDocument, options);
      }
export function useVirtualUsersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.VirtualUsersQuery, Types.VirtualUsersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.VirtualUsersQuery, Types.VirtualUsersQueryVariables>(VirtualUsersDocument, options);
        }
export type VirtualUsersQueryHookResult = ReturnType<typeof useVirtualUsersQuery>;
export type VirtualUsersLazyQueryHookResult = ReturnType<typeof useVirtualUsersLazyQuery>;
export type VirtualUsersQueryResult = Apollo.QueryResult<Types.VirtualUsersQuery, Types.VirtualUsersQueryVariables>;