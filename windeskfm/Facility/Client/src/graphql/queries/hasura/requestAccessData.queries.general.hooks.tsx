import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Talep_Veri_Seti_YetkilendirmeDocument = gql`
    query Analytical_Talep_Veri_Seti_Yetkilendirme($where: analytical_Talep_Veri_Seti_Yetkilendirme_bool_exp) @api(name: generalHasura) {
  analytical_Talep_Veri_Seti_Yetkilendirme(where: $where) {
    Request_Group
    User_Name
    WorkSpace_Id
    WorkSpace_Name
  }
}
    `;

/**
 * __useAnalytical_Talep_Veri_Seti_YetkilendirmeQuery__
 *
 * To run a query within a React component, call `useAnalytical_Talep_Veri_Seti_YetkilendirmeQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Talep_Veri_Seti_YetkilendirmeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Talep_Veri_Seti_YetkilendirmeQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useAnalytical_Talep_Veri_Seti_YetkilendirmeQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Talep_Veri_Seti_YetkilendirmeQuery, Types.Analytical_Talep_Veri_Seti_YetkilendirmeQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Talep_Veri_Seti_YetkilendirmeQuery, Types.Analytical_Talep_Veri_Seti_YetkilendirmeQueryVariables>(Analytical_Talep_Veri_Seti_YetkilendirmeDocument, options);
      }
export function useAnalytical_Talep_Veri_Seti_YetkilendirmeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Talep_Veri_Seti_YetkilendirmeQuery, Types.Analytical_Talep_Veri_Seti_YetkilendirmeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Talep_Veri_Seti_YetkilendirmeQuery, Types.Analytical_Talep_Veri_Seti_YetkilendirmeQueryVariables>(Analytical_Talep_Veri_Seti_YetkilendirmeDocument, options);
        }
export type Analytical_Talep_Veri_Seti_YetkilendirmeQueryHookResult = ReturnType<typeof useAnalytical_Talep_Veri_Seti_YetkilendirmeQuery>;
export type Analytical_Talep_Veri_Seti_YetkilendirmeLazyQueryHookResult = ReturnType<typeof useAnalytical_Talep_Veri_Seti_YetkilendirmeLazyQuery>;
export type Analytical_Talep_Veri_Seti_YetkilendirmeQueryResult = Apollo.QueryResult<Types.Analytical_Talep_Veri_Seti_YetkilendirmeQuery, Types.Analytical_Talep_Veri_Seti_YetkilendirmeQueryVariables>;