import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetComponentByIdDocument = gql`
    query GetComponentById($where: AssetServerComponentWhere, $locatedInFacilityStructuresConnectionWhere2: AssetServerComponentLocatedInFacilityStructuresConnectionWhere) @api(name: generalAsset) {
  assetServerComponents(where: $where) {
    name
    id
    tagNumber
    description
    locatedInFacilityStructuresConnection(
      where: $locatedInFacilityStructuresConnectionWhere2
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
    `;

/**
 * __useGetComponentByIdQuery__
 *
 * To run a query within a React component, call `useGetComponentByIdQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetComponentByIdQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetComponentByIdQuery({
 *   variables: {
 *      where: // value for 'where'
 *      locatedInFacilityStructuresConnectionWhere2: // value for 'locatedInFacilityStructuresConnectionWhere2'
 *   },
 * });
 */
export function useGetComponentByIdQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetComponentByIdQuery, Types.GetComponentByIdQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetComponentByIdQuery, Types.GetComponentByIdQueryVariables>(GetComponentByIdDocument, options);
      }
export function useGetComponentByIdLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetComponentByIdQuery, Types.GetComponentByIdQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetComponentByIdQuery, Types.GetComponentByIdQueryVariables>(GetComponentByIdDocument, options);
        }
export type GetComponentByIdQueryHookResult = ReturnType<typeof useGetComponentByIdQuery>;
export type GetComponentByIdLazyQueryHookResult = ReturnType<typeof useGetComponentByIdLazyQuery>;
export type GetComponentByIdQueryResult = Apollo.QueryResult<Types.GetComponentByIdQuery, Types.GetComponentByIdQueryVariables>;