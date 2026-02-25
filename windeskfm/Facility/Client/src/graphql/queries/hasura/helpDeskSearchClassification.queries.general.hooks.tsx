import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Search_ClassificationDocument = gql`
    query Analytical_Search_Classification($where: analytical_Search_Classification_bool_exp) @api(name: generalHasura) {
  analytical_Search_Classification(where: $where) {
    Classification_Code
    Classification_Id
    Classification_Name
    Type
    language
  }
}
    `;

/**
 * __useAnalytical_Search_ClassificationQuery__
 *
 * To run a query within a React component, call `useAnalytical_Search_ClassificationQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Search_ClassificationQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Search_ClassificationQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_Search_ClassificationQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Search_ClassificationQuery, Types.Analytical_Search_ClassificationQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Search_ClassificationQuery, Types.Analytical_Search_ClassificationQueryVariables>(Analytical_Search_ClassificationDocument, options);
      }
export function useAnalytical_Search_ClassificationLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Search_ClassificationQuery, Types.Analytical_Search_ClassificationQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Search_ClassificationQuery, Types.Analytical_Search_ClassificationQueryVariables>(Analytical_Search_ClassificationDocument, options);
        }
export type Analytical_Search_ClassificationQueryHookResult = ReturnType<typeof useAnalytical_Search_ClassificationQuery>;
export type Analytical_Search_ClassificationLazyQueryHookResult = ReturnType<typeof useAnalytical_Search_ClassificationLazyQuery>;
export type Analytical_Search_ClassificationQueryResult = Apollo.QueryResult<Types.Analytical_Search_ClassificationQuery, Types.Analytical_Search_ClassificationQueryVariables>;