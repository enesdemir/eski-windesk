import * as Types from '../../types/hasura.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const Brdg_Maintenance_PlanedDocument = gql`
    query Brdg_Maintenance_Planed($where: brdg_Maintenance_Planed_bool_exp) @api(name: generalHasura) {
  brdg_Maintenance_Planed(where: $where) {
    Is_Overdue
    MaintenanceMain_EndDate
    MaintenanceMain_Id
    MaintenanceMain_Name
    MaintenanceMain_StartDate
    MaintenanceMain_Status
    MaintenanceMain_WorkSpace
    MaintenanceTask_Code
    MaintenanceTask_Id
    MaintenanceTask_No
    PlanedDate_End
    PlanedDate_Start
    TaskEndDate
    TaskStartDate
    TaskStatus
    WorkSpace_Name
  }
}
    `;

/**
 * __useBrdg_Maintenance_PlanedQuery__
 *
 * To run a query within a React component, call `useBrdg_Maintenance_PlanedQuery` and pass it any options that fit your needs.
 * When your component renders, `useBrdg_Maintenance_PlanedQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useBrdg_Maintenance_PlanedQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useBrdg_Maintenance_PlanedQuery(baseOptions?: Apollo.QueryHookOptions<Types.Brdg_Maintenance_PlanedQuery, Types.Brdg_Maintenance_PlanedQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.Brdg_Maintenance_PlanedQuery, Types.Brdg_Maintenance_PlanedQueryVariables>(Brdg_Maintenance_PlanedDocument, options);
      }
export function useBrdg_Maintenance_PlanedLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.Brdg_Maintenance_PlanedQuery, Types.Brdg_Maintenance_PlanedQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.Brdg_Maintenance_PlanedQuery, Types.Brdg_Maintenance_PlanedQueryVariables>(Brdg_Maintenance_PlanedDocument, options);
        }
export type Brdg_Maintenance_PlanedQueryHookResult = ReturnType<typeof useBrdg_Maintenance_PlanedQuery>;
export type Brdg_Maintenance_PlanedLazyQueryHookResult = ReturnType<typeof useBrdg_Maintenance_PlanedLazyQuery>;
export type Brdg_Maintenance_PlanedQueryResult = Apollo.QueryResult<Types.Brdg_Maintenance_PlanedQuery, Types.Brdg_Maintenance_PlanedQueryVariables>;