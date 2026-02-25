import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MaintenanceFuturePlansDocument = gql`
    query MaintenanceFuturePlans($where: WorkSpaceMaintenanceMainWhere) @api(name: generalWorkspace) {
  workSpaceMaintenanceMains(where: $where) {
    name
    id
    previewSchedulerConnection {
      edges {
        id
        node {
          CheckList {
            id
            labels
            name
          }
        }
      }
    }
  }
}
    `;

/**
 * __useMaintenanceFuturePlansQuery__
 *
 * To run a query within a React component, call `useMaintenanceFuturePlansQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenanceFuturePlansQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenanceFuturePlansQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useMaintenanceFuturePlansQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaintenanceFuturePlansQuery, Types.MaintenanceFuturePlansQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenanceFuturePlansQuery, Types.MaintenanceFuturePlansQueryVariables>(MaintenanceFuturePlansDocument, options);
      }
export function useMaintenanceFuturePlansLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenanceFuturePlansQuery, Types.MaintenanceFuturePlansQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenanceFuturePlansQuery, Types.MaintenanceFuturePlansQueryVariables>(MaintenanceFuturePlansDocument, options);
        }
export type MaintenanceFuturePlansQueryHookResult = ReturnType<typeof useMaintenanceFuturePlansQuery>;
export type MaintenanceFuturePlansLazyQueryHookResult = ReturnType<typeof useMaintenanceFuturePlansLazyQuery>;
export type MaintenanceFuturePlansQueryResult = Apollo.QueryResult<Types.MaintenanceFuturePlansQuery, Types.MaintenanceFuturePlansQueryVariables>;
export const MaintenanceScopesDocument = gql`
    query maintenanceScopes($where: MaintenanceMainWhere) @api(name: generalWorkspace) {
  maintenanceMains(where: $where) {
    scopeType
    Components {
      willBeAppliedToComponents {
        componentOriginal
      }
    }
    FacilityStructures {
      willBeAppliedToFacilityStructures {
        facilityStructureOriginal
      }
    }
    Systems {
      willBeAppliedToSystem {
        SystemOriginal
      }
    }
  }
}
    `;

/**
 * __useMaintenanceScopesQuery__
 *
 * To run a query within a React component, call `useMaintenanceScopesQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenanceScopesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenanceScopesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useMaintenanceScopesQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaintenanceScopesQuery, Types.MaintenanceScopesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenanceScopesQuery, Types.MaintenanceScopesQueryVariables>(MaintenanceScopesDocument, options);
      }
export function useMaintenanceScopesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenanceScopesQuery, Types.MaintenanceScopesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenanceScopesQuery, Types.MaintenanceScopesQueryVariables>(MaintenanceScopesDocument, options);
        }
export type MaintenanceScopesQueryHookResult = ReturnType<typeof useMaintenanceScopesQuery>;
export type MaintenanceScopesLazyQueryHookResult = ReturnType<typeof useMaintenanceScopesLazyQuery>;
export type MaintenanceScopesQueryResult = Apollo.QueryResult<Types.MaintenanceScopesQuery, Types.MaintenanceScopesQueryVariables>;
export const MaintenanceUpcomingPlansDocument = gql`
    query MaintenanceUpcomingPlans($where: WorkSpaceMaintenanceMainWhere, $taskSchedulerWhere2: WorkSpaceMaintenanceMainTaskSchedulerConnectionWhere) @api(name: generalWorkspace) {
  workSpaceMaintenanceMains(where: $where) {
    name
    id
    TaskSchedulerConnection(where: $taskSchedulerWhere2) {
      edges {
        dateTime
        node {
          id
          Status {
            name
          }
          oneTimeOccurrenceDateTime
          parentSchedule {
            CheckList {
              id
              labels
              name
            }
          }
        }
      }
    }
  }
}
    `;

/**
 * __useMaintenanceUpcomingPlansQuery__
 *
 * To run a query within a React component, call `useMaintenanceUpcomingPlansQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenanceUpcomingPlansQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenanceUpcomingPlansQuery({
 *   variables: {
 *      where: // value for 'where'
 *      taskSchedulerWhere2: // value for 'taskSchedulerWhere2'
 *   },
 * });
 */
export function useMaintenanceUpcomingPlansQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaintenanceUpcomingPlansQuery, Types.MaintenanceUpcomingPlansQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenanceUpcomingPlansQuery, Types.MaintenanceUpcomingPlansQueryVariables>(MaintenanceUpcomingPlansDocument, options);
      }
export function useMaintenanceUpcomingPlansLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenanceUpcomingPlansQuery, Types.MaintenanceUpcomingPlansQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenanceUpcomingPlansQuery, Types.MaintenanceUpcomingPlansQueryVariables>(MaintenanceUpcomingPlansDocument, options);
        }
export type MaintenanceUpcomingPlansQueryHookResult = ReturnType<typeof useMaintenanceUpcomingPlansQuery>;
export type MaintenanceUpcomingPlansLazyQueryHookResult = ReturnType<typeof useMaintenanceUpcomingPlansLazyQuery>;
export type MaintenanceUpcomingPlansQueryResult = Apollo.QueryResult<Types.MaintenanceUpcomingPlansQuery, Types.MaintenanceUpcomingPlansQueryVariables>;