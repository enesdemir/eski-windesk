import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Brdg_ClassificationDocument = gql`
    query Brdg_Classification($where: brdg_Classification_bool_exp) @api(name: generalHasura) {
  brdg_Classification(where: $where) {
    Classification_Code
    Classification_Id
    Classification_Name
    Classification_Type
    language
  }
}
    `;

/**
 * __useBrdg_ClassificationQuery__
 *
 * To run a query within a React component, call `useBrdg_ClassificationQuery` and pass it any options that fit your needs.
 * When your component renders, `useBrdg_ClassificationQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useBrdg_ClassificationQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useBrdg_ClassificationQuery(baseOptions?: Apollo.QueryHookOptions<Types.Brdg_ClassificationQuery, Types.Brdg_ClassificationQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Brdg_ClassificationQuery, Types.Brdg_ClassificationQueryVariables>(Brdg_ClassificationDocument, options);
      }
export function useBrdg_ClassificationLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Brdg_ClassificationQuery, Types.Brdg_ClassificationQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Brdg_ClassificationQuery, Types.Brdg_ClassificationQueryVariables>(Brdg_ClassificationDocument, options);
        }
export type Brdg_ClassificationQueryHookResult = ReturnType<typeof useBrdg_ClassificationQuery>;
export type Brdg_ClassificationLazyQueryHookResult = ReturnType<typeof useBrdg_ClassificationLazyQuery>;
export type Brdg_ClassificationQueryResult = Apollo.QueryResult<Types.Brdg_ClassificationQuery, Types.Brdg_ClassificationQueryVariables>;