import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SupportMainsDocument = gql`
    query SupportMains($where: SupportMainWhere, $documentsWhere2: DocumentWhere, $imagesWhere2: ImageWhere) @api(name: generalWorkspace) {
  supportMains(where: $where) {
    name
    WorkSpaceSupportMains {
      id
      key
      documents(where: $documentsWhere2) {
        name
        id
        url
      }
      images(where: $imagesWhere2) {
        url
        id
        name
      }
    }
  }
}
    `;

/**
 * __useSupportMainsQuery__
 *
 * To run a query within a React component, call `useSupportMainsQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportMainsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportMainsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      documentsWhere2: // value for 'documentsWhere2'
 *      imagesWhere2: // value for 'imagesWhere2'
 *   },
 * });
 */
export function useSupportMainsQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportMainsQuery, Types.SupportMainsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportMainsQuery, Types.SupportMainsQueryVariables>(SupportMainsDocument, options);
      }
export function useSupportMainsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportMainsQuery, Types.SupportMainsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportMainsQuery, Types.SupportMainsQueryVariables>(SupportMainsDocument, options);
        }
export type SupportMainsQueryHookResult = ReturnType<typeof useSupportMainsQuery>;
export type SupportMainsLazyQueryHookResult = ReturnType<typeof useSupportMainsLazyQuery>;
export type SupportMainsQueryResult = Apollo.QueryResult<Types.SupportMainsQuery, Types.SupportMainsQueryVariables>;