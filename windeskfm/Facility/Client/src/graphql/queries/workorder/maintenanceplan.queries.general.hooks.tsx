import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MaintenanceTypesDocument = gql`
    query MaintenanceTypes($where: MaintenanceTypeWhere) @api(name: generalWorkspace) {
  maintenanceTypes(where: $where) {
    canDelete
    canDisplay
    createdAt
    language
    owner
    key
    name
    code
    trId
    updatedAt
    isActive
    isDeleted
    id
    labels
  }
}
    `;

/**
 * __useMaintenanceTypesQuery__
 *
 * To run a query within a React component, call `useMaintenanceTypesQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenanceTypesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenanceTypesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useMaintenanceTypesQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaintenanceTypesQuery, Types.MaintenanceTypesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenanceTypesQuery, Types.MaintenanceTypesQueryVariables>(MaintenanceTypesDocument, options);
      }
export function useMaintenanceTypesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenanceTypesQuery, Types.MaintenanceTypesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenanceTypesQuery, Types.MaintenanceTypesQueryVariables>(MaintenanceTypesDocument, options);
        }
export type MaintenanceTypesQueryHookResult = ReturnType<typeof useMaintenanceTypesQuery>;
export type MaintenanceTypesLazyQueryHookResult = ReturnType<typeof useMaintenanceTypesLazyQuery>;
export type MaintenanceTypesQueryResult = Apollo.QueryResult<Types.MaintenanceTypesQuery, Types.MaintenanceTypesQueryVariables>;
export const WorkSpaceMaintenanceMainsDocument = gql`
    query WorkSpaceMaintenanceMains($where: WorkSpaceMaintenanceMainWhere, $documentsWhere2: DocumentWhere, $imagesWhere2: ImageWhere) @api(name: generalWorkspace) {
  workSpaceMaintenanceMains(where: $where) {
    id
    key
    images(where: $imagesWhere2) {
      url
      id
      name
    }
    documents(where: $documentsWhere2) {
      id
      url
      name
    }
  }
}
    `;

/**
 * __useWorkSpaceMaintenanceMainsQuery__
 *
 * To run a query within a React component, call `useWorkSpaceMaintenanceMainsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceMaintenanceMainsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceMaintenanceMainsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      documentsWhere2: // value for 'documentsWhere2'
 *      imagesWhere2: // value for 'imagesWhere2'
 *   },
 * });
 */
export function useWorkSpaceMaintenanceMainsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceMaintenanceMainsQuery, Types.WorkSpaceMaintenanceMainsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceMaintenanceMainsQuery, Types.WorkSpaceMaintenanceMainsQueryVariables>(WorkSpaceMaintenanceMainsDocument, options);
      }
export function useWorkSpaceMaintenanceMainsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceMaintenanceMainsQuery, Types.WorkSpaceMaintenanceMainsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceMaintenanceMainsQuery, Types.WorkSpaceMaintenanceMainsQueryVariables>(WorkSpaceMaintenanceMainsDocument, options);
        }
export type WorkSpaceMaintenanceMainsQueryHookResult = ReturnType<typeof useWorkSpaceMaintenanceMainsQuery>;
export type WorkSpaceMaintenanceMainsLazyQueryHookResult = ReturnType<typeof useWorkSpaceMaintenanceMainsLazyQuery>;
export type WorkSpaceMaintenanceMainsQueryResult = Apollo.QueryResult<Types.WorkSpaceMaintenanceMainsQuery, Types.WorkSpaceMaintenanceMainsQueryVariables>;
export const MaintenanceMainNodesForPlanDocument = gql`
    query MaintenanceMainNodesForPlan($where: MaintenanceTypeWhere, $maintenanceMainNodesWhere2: MaintenanceMainNodeWhere, $maintenanceMainWhere2: MaintenanceMainWhere, $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere, $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere, $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere) @api(name: generalWorkspace) {
  maintenanceMainNodes(where: $maintenanceMainNodesWhere2) {
    MaintenanceMain(where: $maintenanceMainWhere2) {
      name
      key
      description
      id
      labels
      updatedAt
      createdAt
      endDate
      startDate
      tags
      FacilityStructures {
        willBeAppliedToFacilityStructuresConnection(
          where: $willBeAppliedToFacilityStructuresConnectionWhere2
        ) {
          edges {
            node {
              id
              referenceId
            }
          }
        }
      }
      Components {
        willBeAppliedToComponentsConnection(
          where: $willBeAppliedToComponentsConnectionWhere2
        ) {
          edges {
            node {
              id
              referenceId
            }
          }
        }
      }
      Systems {
        willBeAppliedToSystem {
          id
          referenceId
        }
        willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
          edges {
            node {
              id
              referenceId
            }
          }
        }
      }
      MaintenanceType(where: $where) {
        name
        language
        __typename
        trId
        updatedAt
        owner
        key
        code
        isDeleted
        isActive
        id
        labels
        canDelete
        canDisplay
        createdAt
      }
      WorkSpaceMaintenanceMains {
        key
        id
        workFlows {
          name
          id
          labels
        }
        __typename
        workSpaces {
          id
          name
          key
        }
        previewScheduler {
          id
          name
          planStartDate
          planEndDate
          recurrenceType
          dailyOccurrenceTime
          timeString
          CheckList {
            id
            name
          }
          subSchedule {
            id
            name
            oneTimeOccurrenceDateTime
          }
        }
      }
      prioritiy {
        name
        language
        __typename
        id
        labels
        isDeleted
        code
      }
      createdbyUsers {
        key
        referenceId
        __typename
      }
      responsibleUser {
        key
        referenceId
        __typename
      }
      __typename
      woCategory
      scopeType
    }
    __typename
  }
}
    `;

/**
 * __useMaintenanceMainNodesForPlanQuery__
 *
 * To run a query within a React component, call `useMaintenanceMainNodesForPlanQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenanceMainNodesForPlanQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenanceMainNodesForPlanQuery({
 *   variables: {
 *      where: // value for 'where'
 *      maintenanceMainNodesWhere2: // value for 'maintenanceMainNodesWhere2'
 *      maintenanceMainWhere2: // value for 'maintenanceMainWhere2'
 *      willBeAppliedToComponentsConnectionWhere2: // value for 'willBeAppliedToComponentsConnectionWhere2'
 *      willBeAppliedToFacilityStructuresConnectionWhere2: // value for 'willBeAppliedToFacilityStructuresConnectionWhere2'
 *      willBeAppliedToSystemConnectionWhere2: // value for 'willBeAppliedToSystemConnectionWhere2'
 *   },
 * });
 */
export function useMaintenanceMainNodesForPlanQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaintenanceMainNodesForPlanQuery, Types.MaintenanceMainNodesForPlanQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenanceMainNodesForPlanQuery, Types.MaintenanceMainNodesForPlanQueryVariables>(MaintenanceMainNodesForPlanDocument, options);
      }
export function useMaintenanceMainNodesForPlanLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenanceMainNodesForPlanQuery, Types.MaintenanceMainNodesForPlanQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenanceMainNodesForPlanQuery, Types.MaintenanceMainNodesForPlanQueryVariables>(MaintenanceMainNodesForPlanDocument, options);
        }
export type MaintenanceMainNodesForPlanQueryHookResult = ReturnType<typeof useMaintenanceMainNodesForPlanQuery>;
export type MaintenanceMainNodesForPlanLazyQueryHookResult = ReturnType<typeof useMaintenanceMainNodesForPlanLazyQuery>;
export type MaintenanceMainNodesForPlanQueryResult = Apollo.QueryResult<Types.MaintenanceMainNodesForPlanQuery, Types.MaintenanceMainNodesForPlanQueryVariables>;
export const UserMainsDocument = gql`
    query UserMains($where: UserMainWhere, $childsConnectionWhere2: UserMainChildsConnectionWhere) @api(name: generalWorkspace) {
  userMains(where: $where) {
    childsConnection(where: $childsConnectionWhere2) {
      edges {
        node {
          id
          key
          referenceId
          nameOriginal
        }
      }
    }
  }
}
    `;

/**
 * __useUserMainsQuery__
 *
 * To run a query within a React component, call `useUserMainsQuery` and pass it any options that fit your needs.
 * When your component renders, `useUserMainsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUserMainsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      childsConnectionWhere2: // value for 'childsConnectionWhere2'
 *   },
 * });
 */
export function useUserMainsQuery(baseOptions?: Apollo.QueryHookOptions<Types.UserMainsQuery, Types.UserMainsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UserMainsQuery, Types.UserMainsQueryVariables>(UserMainsDocument, options);
      }
export function useUserMainsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UserMainsQuery, Types.UserMainsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UserMainsQuery, Types.UserMainsQueryVariables>(UserMainsDocument, options);
        }
export type UserMainsQueryHookResult = ReturnType<typeof useUserMainsQuery>;
export type UserMainsLazyQueryHookResult = ReturnType<typeof useUserMainsLazyQuery>;
export type UserMainsQueryResult = Apollo.QueryResult<Types.UserMainsQuery, Types.UserMainsQueryVariables>;