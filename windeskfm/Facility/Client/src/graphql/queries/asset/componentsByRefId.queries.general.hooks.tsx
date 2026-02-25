import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AssetServerComponentsDocument = gql`
    query AssetServerComponents($where: AssetServerComponentWhere, $options: AssetServerComponentOptions) @api(name: generalAsset) {
  assetServerComponents(where: $where, options: $options) {
    hasVirtualRelationFacilityStructures {
      referenceLabel
      referenceId
      name
    }
    name
    id
    createdByContacts {
      name
    }
  }
  assetServerComponentsAggregate {
    count
  }
}
    `;

/**
 * __useAssetServerComponentsQuery__
 *
 * To run a query within a React component, call `useAssetServerComponentsQuery` and pass it any options that fit your needs.
 * When your component renders, `useAssetServerComponentsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAssetServerComponentsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useAssetServerComponentsQuery(baseOptions?: Apollo.QueryHookOptions<Types.AssetServerComponentsQuery, Types.AssetServerComponentsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AssetServerComponentsQuery, Types.AssetServerComponentsQueryVariables>(AssetServerComponentsDocument, options);
      }
export function useAssetServerComponentsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AssetServerComponentsQuery, Types.AssetServerComponentsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AssetServerComponentsQuery, Types.AssetServerComponentsQueryVariables>(AssetServerComponentsDocument, options);
        }
export type AssetServerComponentsQueryHookResult = ReturnType<typeof useAssetServerComponentsQuery>;
export type AssetServerComponentsLazyQueryHookResult = ReturnType<typeof useAssetServerComponentsLazyQuery>;
export type AssetServerComponentsQueryResult = Apollo.QueryResult<Types.AssetServerComponentsQuery, Types.AssetServerComponentsQueryVariables>;