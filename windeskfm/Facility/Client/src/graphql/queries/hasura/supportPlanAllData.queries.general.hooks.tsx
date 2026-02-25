import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SupportPlanTaskQueryDocument = gql`
    query SupportPlanTaskQuery($where: brdg_Support_Planed_bool_exp) @api(name: generalHasura) {
  brdg_Support_Planed(where: $where) {
    PlanedDate_End
    PlanedDate_Start
    SupportMain_EndDate
    SupportTask_Code
    SupportMain_Status
    SupportMain_StartDate
    SupportMain_Name
    TaskStatus
    SupportTask_No
    SupportTask_Id
    SupportMain_WorkSpace
    SupportMain_Id
    WorkSpace_Name
    TaskEndDate
    TaskStartDate
    Is_Overdue
  }
}
    `;

/**
 * __useSupportPlanTaskQueryQuery__
 *
 * To run a query within a React component, call `useSupportPlanTaskQueryQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportPlanTaskQueryQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportPlanTaskQueryQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useSupportPlanTaskQueryQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportPlanTaskQueryQuery, Types.SupportPlanTaskQueryQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportPlanTaskQueryQuery, Types.SupportPlanTaskQueryQueryVariables>(SupportPlanTaskQueryDocument, options);
      }
export function useSupportPlanTaskQueryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportPlanTaskQueryQuery, Types.SupportPlanTaskQueryQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportPlanTaskQueryQuery, Types.SupportPlanTaskQueryQueryVariables>(SupportPlanTaskQueryDocument, options);
        }
export type SupportPlanTaskQueryQueryHookResult = ReturnType<typeof useSupportPlanTaskQueryQuery>;
export type SupportPlanTaskQueryLazyQueryHookResult = ReturnType<typeof useSupportPlanTaskQueryLazyQuery>;
export type SupportPlanTaskQueryQueryResult = Apollo.QueryResult<Types.SupportPlanTaskQueryQuery, Types.SupportPlanTaskQueryQueryVariables>;