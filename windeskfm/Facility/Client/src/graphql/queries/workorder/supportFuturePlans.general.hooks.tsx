import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SupportFuturePlansDocument = gql`
    query SupportFuturePlans($where: WorkSpaceSupportMainWhere) @api(name: generalWorkspace) {
  workSpaceSupportMains(where: $where) {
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
 * __useSupportFuturePlansQuery__
 *
 * To run a query within a React component, call `useSupportFuturePlansQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportFuturePlansQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportFuturePlansQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useSupportFuturePlansQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportFuturePlansQuery, Types.SupportFuturePlansQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportFuturePlansQuery, Types.SupportFuturePlansQueryVariables>(SupportFuturePlansDocument, options);
      }
export function useSupportFuturePlansLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportFuturePlansQuery, Types.SupportFuturePlansQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportFuturePlansQuery, Types.SupportFuturePlansQueryVariables>(SupportFuturePlansDocument, options);
        }
export type SupportFuturePlansQueryHookResult = ReturnType<typeof useSupportFuturePlansQuery>;
export type SupportFuturePlansLazyQueryHookResult = ReturnType<typeof useSupportFuturePlansLazyQuery>;
export type SupportFuturePlansQueryResult = Apollo.QueryResult<Types.SupportFuturePlansQuery, Types.SupportFuturePlansQueryVariables>;
export const SupportScopesDocument = gql`
    query supportScopes($where: SupportMainWhere) @api(name: generalWorkspace) {
  supportMains(where: $where) {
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
 * __useSupportScopesQuery__
 *
 * To run a query within a React component, call `useSupportScopesQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportScopesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportScopesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useSupportScopesQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportScopesQuery, Types.SupportScopesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportScopesQuery, Types.SupportScopesQueryVariables>(SupportScopesDocument, options);
      }
export function useSupportScopesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportScopesQuery, Types.SupportScopesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportScopesQuery, Types.SupportScopesQueryVariables>(SupportScopesDocument, options);
        }
export type SupportScopesQueryHookResult = ReturnType<typeof useSupportScopesQuery>;
export type SupportScopesLazyQueryHookResult = ReturnType<typeof useSupportScopesLazyQuery>;
export type SupportScopesQueryResult = Apollo.QueryResult<Types.SupportScopesQuery, Types.SupportScopesQueryVariables>;
export const SupportUpcomingPlansDocument = gql`
    query SupportUpcomingPlans($where: WorkSpaceSupportMainWhere, $taskSchedulerWhere2: WorkSpaceSupportMainTaskSchedulerConnectionWhere) @api(name: generalWorkspace) {
  workSpaceSupportMains(where: $where) {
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
 * __useSupportUpcomingPlansQuery__
 *
 * To run a query within a React component, call `useSupportUpcomingPlansQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportUpcomingPlansQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportUpcomingPlansQuery({
 *   variables: {
 *      where: // value for 'where'
 *      taskSchedulerWhere2: // value for 'taskSchedulerWhere2'
 *   },
 * });
 */
export function useSupportUpcomingPlansQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportUpcomingPlansQuery, Types.SupportUpcomingPlansQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportUpcomingPlansQuery, Types.SupportUpcomingPlansQueryVariables>(SupportUpcomingPlansDocument, options);
      }
export function useSupportUpcomingPlansLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportUpcomingPlansQuery, Types.SupportUpcomingPlansQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportUpcomingPlansQuery, Types.SupportUpcomingPlansQueryVariables>(SupportUpcomingPlansDocument, options);
        }
export type SupportUpcomingPlansQueryHookResult = ReturnType<typeof useSupportUpcomingPlansQuery>;
export type SupportUpcomingPlansLazyQueryHookResult = ReturnType<typeof useSupportUpcomingPlansLazyQuery>;
export type SupportUpcomingPlansQueryResult = Apollo.QueryResult<Types.SupportUpcomingPlansQuery, Types.SupportUpcomingPlansQueryVariables>;