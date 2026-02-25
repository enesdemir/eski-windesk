import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Analytical_AutomatedTasksDocument = gql`
    query Analytical_AutomatedTasks($limit: Int, $offset: Int, $where: analytical_MYM_Response_Escalation_Analysis_bool_exp, $analyticalMymResponseEscalationAnalysisAggregateWhere2: analytical_MYM_Response_Escalation_Analysis_bool_exp) @api(name: generalHasura) {
  analytical_MYM_Response_Escalation_Analysis(
    limit: $limit
    offset: $offset
    where: $where
  ) {
    State_Name
    Task_Code
    Task_Type
    escalationJobId
    AssignedUserName
    Created_Date
    Space_ArchitecturalCode
    UserGroup_Name
  }
  analytical_MYM_Response_Escalation_Analysis_aggregate(
    where: $analyticalMymResponseEscalationAnalysisAggregateWhere2
  ) {
    aggregate {
      count
    }
  }
}
    `;

/**
 * __useAnalytical_AutomatedTasksQuery__
 *
 * To run a query within a React component, call `useAnalytical_AutomatedTasksQuery` and pass it any options that fit your needs.
 * When your component renders, `useAnalytical_AutomatedTasksQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useAnalytical_AutomatedTasksQuery({
 *   variables: {
 *      limit: // value for 'limit'
 *      offset: // value for 'offset'
 *      where: // value for 'where'
 *      analyticalMymResponseEscalationAnalysisAggregateWhere2: // value for 'analyticalMymResponseEscalationAnalysisAggregateWhere2'
 *   },
 * });
 */
export function useAnalytical_AutomatedTasksQuery(baseOptions?: Apollo.QueryHookOptions<Types.Analytical_AutomatedTasksQuery, Types.Analytical_AutomatedTasksQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Analytical_AutomatedTasksQuery, Types.Analytical_AutomatedTasksQueryVariables>(Analytical_AutomatedTasksDocument, options);
      }
export function useAnalytical_AutomatedTasksLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Analytical_AutomatedTasksQuery, Types.Analytical_AutomatedTasksQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Analytical_AutomatedTasksQuery, Types.Analytical_AutomatedTasksQueryVariables>(Analytical_AutomatedTasksDocument, options);
        }
export type Analytical_AutomatedTasksQueryHookResult = ReturnType<typeof useAnalytical_AutomatedTasksQuery>;
export type Analytical_AutomatedTasksLazyQueryHookResult = ReturnType<typeof useAnalytical_AutomatedTasksLazyQuery>;
export type Analytical_AutomatedTasksQueryResult = Apollo.QueryResult<Types.Analytical_AutomatedTasksQuery, Types.Analytical_AutomatedTasksQueryVariables>;