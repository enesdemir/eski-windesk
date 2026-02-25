import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SupportTypesDocument = gql`
    query SupportTypes($where: SupportTypeWhere, $supportWoCategoriesWhere2: SupportWoCategoryWhere) @api(name: generalWorkspace) {
  supportTypes(where: $where) {
    createdAt
    name
    key
    id
    labels
    code
  }
}
    `;

/**
 * __useSupportTypesQuery__
 *
 * To run a query within a React component, call `useSupportTypesQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportTypesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportTypesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      supportWoCategoriesWhere2: // value for 'supportWoCategoriesWhere2'
 *   },
 * });
 */
export function useSupportTypesQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportTypesQuery, Types.SupportTypesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportTypesQuery, Types.SupportTypesQueryVariables>(SupportTypesDocument, options);
      }
export function useSupportTypesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportTypesQuery, Types.SupportTypesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportTypesQuery, Types.SupportTypesQueryVariables>(SupportTypesDocument, options);
        }
export type SupportTypesQueryHookResult = ReturnType<typeof useSupportTypesQuery>;
export type SupportTypesLazyQueryHookResult = ReturnType<typeof useSupportTypesLazyQuery>;
export type SupportTypesQueryResult = Apollo.QueryResult<Types.SupportTypesQuery, Types.SupportTypesQueryVariables>;