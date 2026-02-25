import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const StickerTemplatesDocument = gql`
    query StickerTemplates($where: StickerTemplateWhere) @api(name: generalFacility) {
  stickerTemplates(where: $where) {
    name
    uid
    templateSchema
    Images {
      url
      id
    }
    BackgroundImage {
      id
      url
    }
  }
}
    `;

/**
 * __useStickerTemplatesQuery__
 *
 * To run a query within a React component, call `useStickerTemplatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useStickerTemplatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useStickerTemplatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useStickerTemplatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.StickerTemplatesQuery, Types.StickerTemplatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.StickerTemplatesQuery, Types.StickerTemplatesQueryVariables>(StickerTemplatesDocument, options);
      }
export function useStickerTemplatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.StickerTemplatesQuery, Types.StickerTemplatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.StickerTemplatesQuery, Types.StickerTemplatesQueryVariables>(StickerTemplatesDocument, options);
        }
export type StickerTemplatesQueryHookResult = ReturnType<typeof useStickerTemplatesQuery>;
export type StickerTemplatesLazyQueryHookResult = ReturnType<typeof useStickerTemplatesLazyQuery>;
export type StickerTemplatesQueryResult = Apollo.QueryResult<Types.StickerTemplatesQuery, Types.StickerTemplatesQueryVariables>;