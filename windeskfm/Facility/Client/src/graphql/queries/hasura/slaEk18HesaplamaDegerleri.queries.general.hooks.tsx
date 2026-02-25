import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_Sla_Ek18_Hesaplama_DegerleriDocument = gql`
    query Analytical_Sla_Ek18_Hesaplama_Degerleri($where: analytical_Sla_Ek18_Hesaplama_Degerleri_bool_exp, $limit: Int, $offset: Int) @api(name: generalHasura) {
  analytical_Sla_Ek18_Hesaplama_Degerleri(
    where: $where
    limit: $limit
    offset: $offset
  ) {
    Category_Protocol_Code
    HDS_Class
    HDS_Class_Code
    HDS_Error_Score
    HDS_Penalty_Rate
    HE_Class
    HE_Class_Code
    HE_Error_Score
    HE_Penalty_Rate
    HYS_Class
    HYS_Class_Code
    HYS_Error_Score
    HYS_Penalty_Rate
    Importance_Error_Score
    Importance_Level
    Importance_Level_Code
    Importance_Penalty_Rate
    Performance_Parameter
    Performance_Parameter_Description
    Performance_Parameter_Title
    Sla_Id
    Sla_Name
    Sla_Type
  }
  analytical_Sla_Ek18_Hesaplama_Degerleri_aggregate(where: $where) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_Sla_Ek18_Hesaplama_DegerleriQuery__
 *
 * To run a query within a React component, call `useAnalytical_Sla_Ek18_Hesaplama_DegerleriQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_Sla_Ek18_Hesaplama_DegerleriQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_Sla_Ek18_Hesaplama_DegerleriQuery({
 *   variables: {
 *      where: // value for 'where'
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *   },
 * });
 */
export function useAnalytical_Sla_Ek18_Hesaplama_DegerleriQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_Sla_Ek18_Hesaplama_DegerleriQuery, Types.Analytical_Sla_Ek18_Hesaplama_DegerleriQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_Sla_Ek18_Hesaplama_DegerleriQuery, Types.Analytical_Sla_Ek18_Hesaplama_DegerleriQueryVariables>(Analytical_Sla_Ek18_Hesaplama_DegerleriDocument, options);
      }
export function useAnalytical_Sla_Ek18_Hesaplama_DegerleriLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_Sla_Ek18_Hesaplama_DegerleriQuery, Types.Analytical_Sla_Ek18_Hesaplama_DegerleriQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_Sla_Ek18_Hesaplama_DegerleriQuery, Types.Analytical_Sla_Ek18_Hesaplama_DegerleriQueryVariables>(Analytical_Sla_Ek18_Hesaplama_DegerleriDocument, options);
        }
export type Analytical_Sla_Ek18_Hesaplama_DegerleriQueryHookResult = ReturnType<typeof useAnalytical_Sla_Ek18_Hesaplama_DegerleriQuery>;
export type Analytical_Sla_Ek18_Hesaplama_DegerleriLazyQueryHookResult = ReturnType<typeof useAnalytical_Sla_Ek18_Hesaplama_DegerleriLazyQuery>;
export type Analytical_Sla_Ek18_Hesaplama_DegerleriQueryResult = Apollo.QueryResult<Types.Analytical_Sla_Ek18_Hesaplama_DegerleriQuery, Types.Analytical_Sla_Ek18_Hesaplama_DegerleriQueryVariables>;