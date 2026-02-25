import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const AssetServerComponentsByContactDocument = gql`
    query AssetServerComponentsByContact($where: AssetServerComponentWhere, $options: AssetServerComponentOptions) @api(name: generalAsset) {
  assetServerComponents(where: $where, options: $options) {
    labels
    name
    id
    createdByContacts {
      name
      referenceId
      referenceLabel
      url
    }
  }
  assetServerComponentsAggregate {
    count
  }
}
    `;

/**
 * __useAssetServerComponentsByContactQuery__
 *
 * To run a query within a React component, call `useAssetServerComponentsByContactQuery` and pass it any options that fit your needs.
 * When your component renders, `useAssetServerComponentsByContactQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAssetServerComponentsByContactQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useAssetServerComponentsByContactQuery(baseOptions?: Apollo.QueryHookOptions<Types.AssetServerComponentsByContactQuery, Types.AssetServerComponentsByContactQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.AssetServerComponentsByContactQuery, Types.AssetServerComponentsByContactQueryVariables>(AssetServerComponentsByContactDocument, options);
      }
export function useAssetServerComponentsByContactLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.AssetServerComponentsByContactQuery, Types.AssetServerComponentsByContactQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.AssetServerComponentsByContactQuery, Types.AssetServerComponentsByContactQueryVariables>(AssetServerComponentsByContactDocument, options);
        }
export type AssetServerComponentsByContactQueryHookResult = ReturnType<typeof useAssetServerComponentsByContactQuery>;
export type AssetServerComponentsByContactLazyQueryHookResult = ReturnType<typeof useAssetServerComponentsByContactLazyQuery>;
export type AssetServerComponentsByContactQueryResult = Apollo.QueryResult<Types.AssetServerComponentsByContactQuery, Types.AssetServerComponentsByContactQueryVariables>;