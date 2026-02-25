import * as Types from '../../types/asset.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const ComponentStickerTemplatesDocument = gql`
    query ComponentStickerTemplates @api(name: generalAsset) {
  stickerTemplates {
    name
    uid
    templateSchema
    isDeleted
    Images {
      uid
      url
      name
      key
    }
    BackgroundImage {
      uid
      url
      name
      key
    }
  }
}
    `;

/**
 * __useComponentStickerTemplatesQuery__
 *
 * To run a query within a React component, call `useComponentStickerTemplatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useComponentStickerTemplatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useComponentStickerTemplatesQuery({
 *   variables: {
 *   },
 * });
 */
export function useComponentStickerTemplatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.ComponentStickerTemplatesQuery, Types.ComponentStickerTemplatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ComponentStickerTemplatesQuery, Types.ComponentStickerTemplatesQueryVariables>(ComponentStickerTemplatesDocument, options);
      }
export function useComponentStickerTemplatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ComponentStickerTemplatesQuery, Types.ComponentStickerTemplatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ComponentStickerTemplatesQuery, Types.ComponentStickerTemplatesQueryVariables>(ComponentStickerTemplatesDocument, options);
        }
export type ComponentStickerTemplatesQueryHookResult = ReturnType<typeof useComponentStickerTemplatesQuery>;
export type ComponentStickerTemplatesLazyQueryHookResult = ReturnType<typeof useComponentStickerTemplatesLazyQuery>;
export type ComponentStickerTemplatesQueryResult = Apollo.QueryResult<Types.ComponentStickerTemplatesQuery, Types.ComponentStickerTemplatesQueryVariables>;