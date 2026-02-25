import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetIssueRequestTypeFirstLevelsDocument = gql`
    query GetIssueRequestTypeFirstLevels @api(name: generalWorkspace) {
  workOrderClassificationQueries {
    issueRequestTypeFirstLevels_ar {
      name
      key
      code
    }
    issueRequestTypeFirstLevels_en {
      name
      key
      code
    }
    issueRequestTypeFirstLevels_tr {
      name
      key
      code
    }
  }
}
    `;

/**
 * __useGetIssueRequestTypeFirstLevelsQuery__
 *
 * To run a query within a React component, call `useGetIssueRequestTypeFirstLevelsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetIssueRequestTypeFirstLevelsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetIssueRequestTypeFirstLevelsQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetIssueRequestTypeFirstLevelsQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetIssueRequestTypeFirstLevelsQuery, Types.GetIssueRequestTypeFirstLevelsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetIssueRequestTypeFirstLevelsQuery, Types.GetIssueRequestTypeFirstLevelsQueryVariables>(GetIssueRequestTypeFirstLevelsDocument, options);
      }
export function useGetIssueRequestTypeFirstLevelsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetIssueRequestTypeFirstLevelsQuery, Types.GetIssueRequestTypeFirstLevelsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetIssueRequestTypeFirstLevelsQuery, Types.GetIssueRequestTypeFirstLevelsQueryVariables>(GetIssueRequestTypeFirstLevelsDocument, options);
        }
export type GetIssueRequestTypeFirstLevelsQueryHookResult = ReturnType<typeof useGetIssueRequestTypeFirstLevelsQuery>;
export type GetIssueRequestTypeFirstLevelsLazyQueryHookResult = ReturnType<typeof useGetIssueRequestTypeFirstLevelsLazyQuery>;
export type GetIssueRequestTypeFirstLevelsQueryResult = Apollo.QueryResult<Types.GetIssueRequestTypeFirstLevelsQuery, Types.GetIssueRequestTypeFirstLevelsQueryVariables>;
export const GetIssueRequestTypesOfIssueRootCauseDocument = gql`
    query GetIssueRequestTypesOfIssueRootCause($where: RootCauseWhere, $issueRequestTypesConnectionWhere2: RootCauseIssueRequestTypesConnectionWhere, $parentOfArConnectionWhere2: RootCauseParentOfArConnectionWhere, $parentOfTrConnectionWhere2: RootCauseParentOfTrConnectionWhere, $parentOfEnConnectionWhere2: RootCauseParentOfEnConnectionWhere) @api(name: generalWorkspace) {
  rootCauses(where: $where) {
    code
    name
    issueRequestTypesConnection(where: $issueRequestTypesConnectionWhere2) {
      edges {
        node {
          code
          name
        }
      }
    }
    parentOfArConnection(where: $parentOfArConnectionWhere2) {
      edges {
        node {
          name
        }
      }
    }
    parentOfTrConnection(where: $parentOfTrConnectionWhere2) {
      edges {
        node {
          name
        }
      }
    }
    parentOfEnConnection(where: $parentOfEnConnectionWhere2) {
      edges {
        node {
          name
        }
      }
    }
  }
}
    `;

/**
 * __useGetIssueRequestTypesOfIssueRootCauseQuery__
 *
 * To run a query within a React component, call `useGetIssueRequestTypesOfIssueRootCauseQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetIssueRequestTypesOfIssueRootCauseQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetIssueRequestTypesOfIssueRootCauseQuery({
 *   variables: {
 *      where: // value for 'where'
 *      issueRequestTypesConnectionWhere2: // value for 'issueRequestTypesConnectionWhere2'
 *      parentOfArConnectionWhere2: // value for 'parentOfArConnectionWhere2'
 *      parentOfTrConnectionWhere2: // value for 'parentOfTrConnectionWhere2'
 *      parentOfEnConnectionWhere2: // value for 'parentOfEnConnectionWhere2'
 *   },
 * });
 */
export function useGetIssueRequestTypesOfIssueRootCauseQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetIssueRequestTypesOfIssueRootCauseQuery, Types.GetIssueRequestTypesOfIssueRootCauseQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetIssueRequestTypesOfIssueRootCauseQuery, Types.GetIssueRequestTypesOfIssueRootCauseQueryVariables>(GetIssueRequestTypesOfIssueRootCauseDocument, options);
      }
export function useGetIssueRequestTypesOfIssueRootCauseLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetIssueRequestTypesOfIssueRootCauseQuery, Types.GetIssueRequestTypesOfIssueRootCauseQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetIssueRequestTypesOfIssueRootCauseQuery, Types.GetIssueRequestTypesOfIssueRootCauseQueryVariables>(GetIssueRequestTypesOfIssueRootCauseDocument, options);
        }
export type GetIssueRequestTypesOfIssueRootCauseQueryHookResult = ReturnType<typeof useGetIssueRequestTypesOfIssueRootCauseQuery>;
export type GetIssueRequestTypesOfIssueRootCauseLazyQueryHookResult = ReturnType<typeof useGetIssueRequestTypesOfIssueRootCauseLazyQuery>;
export type GetIssueRequestTypesOfIssueRootCauseQueryResult = Apollo.QueryResult<Types.GetIssueRequestTypesOfIssueRootCauseQuery, Types.GetIssueRequestTypesOfIssueRootCauseQueryVariables>;
export const WorkOrderClassificationQueriesDocument = gql`
    query WorkOrderClassificationQueries($key: String!) @api(name: generalWorkspace) {
  workOrderClassificationQueries {
    issueRequestTypeFirstLevel(key: $key) {
      code
      key
      name
    }
  }
}
    `;

/**
 * __useWorkOrderClassificationQueriesQuery__
 *
 * To run a query within a React component, call `useWorkOrderClassificationQueriesQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkOrderClassificationQueriesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkOrderClassificationQueriesQuery({
 *   variables: {
 *      key: // value for 'key'
 *   },
 * });
 */
export function useWorkOrderClassificationQueriesQuery(baseOptions: Apollo.QueryHookOptions<Types.WorkOrderClassificationQueriesQuery, Types.WorkOrderClassificationQueriesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkOrderClassificationQueriesQuery, Types.WorkOrderClassificationQueriesQueryVariables>(WorkOrderClassificationQueriesDocument, options);
      }
export function useWorkOrderClassificationQueriesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkOrderClassificationQueriesQuery, Types.WorkOrderClassificationQueriesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkOrderClassificationQueriesQuery, Types.WorkOrderClassificationQueriesQueryVariables>(WorkOrderClassificationQueriesDocument, options);
        }
export type WorkOrderClassificationQueriesQueryHookResult = ReturnType<typeof useWorkOrderClassificationQueriesQuery>;
export type WorkOrderClassificationQueriesLazyQueryHookResult = ReturnType<typeof useWorkOrderClassificationQueriesLazyQuery>;
export type WorkOrderClassificationQueriesQueryResult = Apollo.QueryResult<Types.WorkOrderClassificationQueriesQuery, Types.WorkOrderClassificationQueriesQueryVariables>;
export const WorkSpaceWorkFlowStatesDocument = gql`
    query WorkSpaceWorkFlowStates($where: WorkSpaceWorkFlowStateWhere, $defaultRootCauseConnectionWhere2: WorkSpaceWorkFlowStateDefaultRootCauseConnectionWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlowStates(where: $where) {
    defaultRootCauseConnection(where: $defaultRootCauseConnectionWhere2) {
      edges {
        node {
          code
        }
      }
    }
  }
}
    `;

/**
 * __useWorkSpaceWorkFlowStatesQuery__
 *
 * To run a query within a React component, call `useWorkSpaceWorkFlowStatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceWorkFlowStatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceWorkFlowStatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      defaultRootCauseConnectionWhere2: // value for 'defaultRootCauseConnectionWhere2'
 *   },
 * });
 */
export function useWorkSpaceWorkFlowStatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceWorkFlowStatesQuery, Types.WorkSpaceWorkFlowStatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceWorkFlowStatesQuery, Types.WorkSpaceWorkFlowStatesQueryVariables>(WorkSpaceWorkFlowStatesDocument, options);
      }
export function useWorkSpaceWorkFlowStatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceWorkFlowStatesQuery, Types.WorkSpaceWorkFlowStatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceWorkFlowStatesQuery, Types.WorkSpaceWorkFlowStatesQueryVariables>(WorkSpaceWorkFlowStatesDocument, options);
        }
export type WorkSpaceWorkFlowStatesQueryHookResult = ReturnType<typeof useWorkSpaceWorkFlowStatesQuery>;
export type WorkSpaceWorkFlowStatesLazyQueryHookResult = ReturnType<typeof useWorkSpaceWorkFlowStatesLazyQuery>;
export type WorkSpaceWorkFlowStatesQueryResult = Apollo.QueryResult<Types.WorkSpaceWorkFlowStatesQuery, Types.WorkSpaceWorkFlowStatesQueryVariables>;