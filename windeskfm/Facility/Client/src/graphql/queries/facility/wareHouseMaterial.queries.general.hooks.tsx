import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const WareHousesGeneralDocument = gql`
    query WareHousesGeneral($where: WareHouseWhere, $storedInResourcesConnectionWhere2: WareHouseStoredInResourcesConnectionWhere, $storedInSparesConnectionWhere2: WareHouseStoredInSparesConnectionWhere, $options: WareHouseOptions) @api(name: generalFacility) {
  wareHouses(where: $where, options: $options) {
    name
    storedInResourcesConnection(where: $storedInResourcesConnectionWhere2) {
      edges {
        node {
          name
          url
          createdAt
          updatedAt
        }
        amount
        reserved
      }
      totalCount
    }
    storedInSparesConnection(where: $storedInSparesConnectionWhere2) {
      edges {
        node {
          name
          url
          createdAt
          updatedAt
        }
        reserved
        amount
      }
      totalCount
    }
  }
}
    `;

/**
 * __useWareHousesGeneralQuery__
 *
 * To run a query within a React component, call `useWareHousesGeneralQuery` and pass it any options that fit your needs.
 * When your component renders, `useWareHousesGeneralQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWareHousesGeneralQuery({
 *   variables: {
 *      where: // value for 'where'
 *      storedInResourcesConnectionWhere2: // value for 'storedInResourcesConnectionWhere2'
 *      storedInSparesConnectionWhere2: // value for 'storedInSparesConnectionWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useWareHousesGeneralQuery(baseOptions?: Apollo.QueryHookOptions<Types.WareHousesGeneralQuery, Types.WareHousesGeneralQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WareHousesGeneralQuery, Types.WareHousesGeneralQueryVariables>(WareHousesGeneralDocument, options);
      }
export function useWareHousesGeneralLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WareHousesGeneralQuery, Types.WareHousesGeneralQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WareHousesGeneralQuery, Types.WareHousesGeneralQueryVariables>(WareHousesGeneralDocument, options);
        }
export type WareHousesGeneralQueryHookResult = ReturnType<typeof useWareHousesGeneralQuery>;
export type WareHousesGeneralLazyQueryHookResult = ReturnType<typeof useWareHousesGeneralLazyQuery>;
export type WareHousesGeneralQueryResult = Apollo.QueryResult<Types.WareHousesGeneralQuery, Types.WareHousesGeneralQueryVariables>;
export const WareHousesbyIDsDocument = gql`
    query WareHousesbyIDs($where: WareHouseWhere) @api(name: generalFacility) {
  wareHouses(where: $where) {
    name
    id
    key
  }
}
    `;

/**
 * __useWareHousesbyIDsQuery__
 *
 * To run a query within a React component, call `useWareHousesbyIDsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWareHousesbyIDsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWareHousesbyIDsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useWareHousesbyIDsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WareHousesbyIDsQuery, Types.WareHousesbyIDsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WareHousesbyIDsQuery, Types.WareHousesbyIDsQueryVariables>(WareHousesbyIDsDocument, options);
      }
export function useWareHousesbyIDsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WareHousesbyIDsQuery, Types.WareHousesbyIDsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WareHousesbyIDsQuery, Types.WareHousesbyIDsQueryVariables>(WareHousesbyIDsDocument, options);
        }
export type WareHousesbyIDsQueryHookResult = ReturnType<typeof useWareHousesbyIDsQuery>;
export type WareHousesbyIDsLazyQueryHookResult = ReturnType<typeof useWareHousesbyIDsLazyQuery>;
export type WareHousesbyIDsQueryResult = Apollo.QueryResult<Types.WareHousesbyIDsQuery, Types.WareHousesbyIDsQueryVariables>;