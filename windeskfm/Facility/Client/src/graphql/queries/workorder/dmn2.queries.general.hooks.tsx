import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Dmn2sDocument = gql`
    query Dmn2s($where: DMN2Where) @api(name: generalWorkspace) {
  dmn2s(where: $where) {
    id
    name
    argWeight
    rules
  }
}
    `;

/**
 * __useDmn2sQuery__
 *
 * To run a query within a React component, call `useDmn2sQuery` and pass it any options that fit your needs.
 * When your component renders, `useDmn2sQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useDmn2sQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useDmn2sQuery(baseOptions?: Apollo.QueryHookOptions<Types.Dmn2sQuery, Types.Dmn2sQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Dmn2sQuery, Types.Dmn2sQueryVariables>(Dmn2sDocument, options);
      }
export function useDmn2sLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Dmn2sQuery, Types.Dmn2sQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Dmn2sQuery, Types.Dmn2sQueryVariables>(Dmn2sDocument, options);
        }
export type Dmn2sQueryHookResult = ReturnType<typeof useDmn2sQuery>;
export type Dmn2sLazyQueryHookResult = ReturnType<typeof useDmn2sLazyQuery>;
export type Dmn2sQueryResult = Apollo.QueryResult<Types.Dmn2sQuery, Types.Dmn2sQueryVariables>;