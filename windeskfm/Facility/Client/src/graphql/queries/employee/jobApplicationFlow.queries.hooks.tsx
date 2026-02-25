import * as Types from '../../types/employee.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetStageFlowsDocument = gql`
    query GetStageFlows @api(name: employee) {
  getStageFlows {
    uid
    name
    description
    version
    isActive
    isDefault
    createdAt
    updatedAt
    isDeleted
    canDelete
    canDisplay
  }
}
    `;

/**
 * __useGetStageFlowsQuery__
 *
 * To run a query within a React component, call `useGetStageFlowsQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetStageFlowsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetStageFlowsQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetStageFlowsQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetStageFlowsQuery, Types.GetStageFlowsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetStageFlowsQuery, Types.GetStageFlowsQueryVariables>(GetStageFlowsDocument, options);
      }
export function useGetStageFlowsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetStageFlowsQuery, Types.GetStageFlowsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetStageFlowsQuery, Types.GetStageFlowsQueryVariables>(GetStageFlowsDocument, options);
        }
export type GetStageFlowsQueryHookResult = ReturnType<typeof useGetStageFlowsQuery>;
export type GetStageFlowsLazyQueryHookResult = ReturnType<typeof useGetStageFlowsLazyQuery>;
export type GetStageFlowsQueryResult = Apollo.QueryResult<Types.GetStageFlowsQuery, Types.GetStageFlowsQueryVariables>;
export const GetStageFlowDefaultDocument = gql`
    query GetStageFlowDefault @api(name: employee) {
  getStageFlows {
    uid
  }
}
    `;

/**
 * __useGetStageFlowDefaultQuery__
 *
 * To run a query within a React component, call `useGetStageFlowDefaultQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetStageFlowDefaultQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetStageFlowDefaultQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetStageFlowDefaultQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetStageFlowDefaultQuery, Types.GetStageFlowDefaultQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetStageFlowDefaultQuery, Types.GetStageFlowDefaultQueryVariables>(GetStageFlowDefaultDocument, options);
      }
export function useGetStageFlowDefaultLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetStageFlowDefaultQuery, Types.GetStageFlowDefaultQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetStageFlowDefaultQuery, Types.GetStageFlowDefaultQueryVariables>(GetStageFlowDefaultDocument, options);
        }
export type GetStageFlowDefaultQueryHookResult = ReturnType<typeof useGetStageFlowDefaultQuery>;
export type GetStageFlowDefaultLazyQueryHookResult = ReturnType<typeof useGetStageFlowDefaultLazyQuery>;
export type GetStageFlowDefaultQueryResult = Apollo.QueryResult<Types.GetStageFlowDefaultQuery, Types.GetStageFlowDefaultQueryVariables>;
export const GetStageFlowDocument = gql`
    query GetStageFlow($stageFlowId: ID!) @api(name: employee) {
  getStageFlow(stageFlowId: $stageFlowId) {
    uid
    name
    description
    version
    isActive
    isDefault
    createdAt
    updatedAt
    isDeleted
    canDelete
    canDisplay
  }
}
    `;

/**
 * __useGetStageFlowQuery__
 *
 * To run a query within a React component, call `useGetStageFlowQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetStageFlowQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetStageFlowQuery({
 *   variables: {
 *      stageFlowId: // value for 'stageFlowId'
 *   },
 * });
 */
export function useGetStageFlowQuery(baseOptions: Apollo.QueryHookOptions<Types.GetStageFlowQuery, Types.GetStageFlowQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetStageFlowQuery, Types.GetStageFlowQueryVariables>(GetStageFlowDocument, options);
      }
export function useGetStageFlowLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetStageFlowQuery, Types.GetStageFlowQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetStageFlowQuery, Types.GetStageFlowQueryVariables>(GetStageFlowDocument, options);
        }
export type GetStageFlowQueryHookResult = ReturnType<typeof useGetStageFlowQuery>;
export type GetStageFlowLazyQueryHookResult = ReturnType<typeof useGetStageFlowLazyQuery>;
export type GetStageFlowQueryResult = Apollo.QueryResult<Types.GetStageFlowQuery, Types.GetStageFlowQueryVariables>;
export const GetDefaultStageFlowDocument = gql`
    query GetDefaultStageFlow @api(name: employee) {
  getDefaultStageFlow {
    uid
    name
    description
    version
    isActive
    isDefault
    createdAt
    updatedAt
    isDeleted
    canDelete
    canDisplay
  }
}
    `;

/**
 * __useGetDefaultStageFlowQuery__
 *
 * To run a query within a React component, call `useGetDefaultStageFlowQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetDefaultStageFlowQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetDefaultStageFlowQuery({
 *   variables: {
 *   },
 * });
 */
export function useGetDefaultStageFlowQuery(baseOptions?: Apollo.QueryHookOptions<Types.GetDefaultStageFlowQuery, Types.GetDefaultStageFlowQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetDefaultStageFlowQuery, Types.GetDefaultStageFlowQueryVariables>(GetDefaultStageFlowDocument, options);
      }
export function useGetDefaultStageFlowLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetDefaultStageFlowQuery, Types.GetDefaultStageFlowQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetDefaultStageFlowQuery, Types.GetDefaultStageFlowQueryVariables>(GetDefaultStageFlowDocument, options);
        }
export type GetDefaultStageFlowQueryHookResult = ReturnType<typeof useGetDefaultStageFlowQuery>;
export type GetDefaultStageFlowLazyQueryHookResult = ReturnType<typeof useGetDefaultStageFlowLazyQuery>;
export type GetDefaultStageFlowQueryResult = Apollo.QueryResult<Types.GetDefaultStageFlowQuery, Types.GetDefaultStageFlowQueryVariables>;
export const GetStageFlowStagesDocument = gql`
    query GetStageFlowStages($stageFlowId: ID!) @api(name: employee) {
  getStageFlowStages(stageFlowId: $stageFlowId) {
    uid
    level
    name
    description
    status
    requiredApprovals
    receivedApprovals
    requiresAllApprovals
    evaluationCriteria
    isTemplate
    templateId
    createdAt
    updatedAt
    isDeleted
    canDelete
    canDisplay
    assignedReviewers {
      uid
      referenceId
      firstName
      lastName
      email
      role
      department
      isDeleted
      createdAt
      updatedAt
    }
  }
}
    `;

/**
 * __useGetStageFlowStagesQuery__
 *
 * To run a query within a React component, call `useGetStageFlowStagesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetStageFlowStagesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetStageFlowStagesQuery({
 *   variables: {
 *      stageFlowId: // value for 'stageFlowId'
 *   },
 * });
 */
export function useGetStageFlowStagesQuery(baseOptions: Apollo.QueryHookOptions<Types.GetStageFlowStagesQuery, Types.GetStageFlowStagesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetStageFlowStagesQuery, Types.GetStageFlowStagesQueryVariables>(GetStageFlowStagesDocument, options);
      }
export function useGetStageFlowStagesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetStageFlowStagesQuery, Types.GetStageFlowStagesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetStageFlowStagesQuery, Types.GetStageFlowStagesQueryVariables>(GetStageFlowStagesDocument, options);
        }
export type GetStageFlowStagesQueryHookResult = ReturnType<typeof useGetStageFlowStagesQuery>;
export type GetStageFlowStagesLazyQueryHookResult = ReturnType<typeof useGetStageFlowStagesLazyQuery>;
export type GetStageFlowStagesQueryResult = Apollo.QueryResult<Types.GetStageFlowStagesQuery, Types.GetStageFlowStagesQueryVariables>;
export const GetApplicationStagesDocument = gql`
    query GetApplicationStages($applicationId: ID!) @api(name: employee) {
  getApplicationStages(applicationId: $applicationId) {
    uid
    level
    name
    description
    status
    requiredApprovals
    receivedApprovals
    requiresAllApprovals
    evaluationCriteria
    isTemplate
    templateId
    createdAt
    updatedAt
    isDeleted
    canDelete
    canDisplay
    assignedReviewers {
      uid
      referenceId
      firstName
      lastName
      email
      role
      department
      isDeleted
      createdAt
      updatedAt
    }
  }
}
    `;

/**
 * __useGetApplicationStagesQuery__
 *
 * To run a query within a React component, call `useGetApplicationStagesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetApplicationStagesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetApplicationStagesQuery({
 *   variables: {
 *      applicationId: // value for 'applicationId'
 *   },
 * });
 */
export function useGetApplicationStagesQuery(baseOptions: Apollo.QueryHookOptions<Types.GetApplicationStagesQuery, Types.GetApplicationStagesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetApplicationStagesQuery, Types.GetApplicationStagesQueryVariables>(GetApplicationStagesDocument, options);
      }
export function useGetApplicationStagesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetApplicationStagesQuery, Types.GetApplicationStagesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetApplicationStagesQuery, Types.GetApplicationStagesQueryVariables>(GetApplicationStagesDocument, options);
        }
export type GetApplicationStagesQueryHookResult = ReturnType<typeof useGetApplicationStagesQuery>;
export type GetApplicationStagesLazyQueryHookResult = ReturnType<typeof useGetApplicationStagesLazyQuery>;
export type GetApplicationStagesQueryResult = Apollo.QueryResult<Types.GetApplicationStagesQuery, Types.GetApplicationStagesQueryVariables>;
export const GetMyPendingStagesDocument = gql`
    query GetMyPendingStages($reviewerId: ID!) @api(name: employee) {
  getMyPendingStages(reviewerId: $reviewerId) {
    uid
    level
    name
    description
    status
    requiredApprovals
    receivedApprovals
    requiresAllApprovals
    evaluationCriteria
    isTemplate
    templateId
    createdAt
    updatedAt
    isDeleted
    canDelete
    canDisplay
    application {
      uid
      applicationNumber
      status
      targetPosition
      targetDepartment
      applicant {
        uid
        firstName
        lastName
        email
      }
    }
    assignedReviewers {
      uid
      referenceId
      firstName
      lastName
      email
      role
      department
      isDeleted
      createdAt
      updatedAt
    }
  }
}
    `;

/**
 * __useGetMyPendingStagesQuery__
 *
 * To run a query within a React component, call `useGetMyPendingStagesQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetMyPendingStagesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetMyPendingStagesQuery({
 *   variables: {
 *      reviewerId: // value for 'reviewerId'
 *   },
 * });
 */
export function useGetMyPendingStagesQuery(baseOptions: Apollo.QueryHookOptions<Types.GetMyPendingStagesQuery, Types.GetMyPendingStagesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetMyPendingStagesQuery, Types.GetMyPendingStagesQueryVariables>(GetMyPendingStagesDocument, options);
      }
export function useGetMyPendingStagesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetMyPendingStagesQuery, Types.GetMyPendingStagesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetMyPendingStagesQuery, Types.GetMyPendingStagesQueryVariables>(GetMyPendingStagesDocument, options);
        }
export type GetMyPendingStagesQueryHookResult = ReturnType<typeof useGetMyPendingStagesQuery>;
export type GetMyPendingStagesLazyQueryHookResult = ReturnType<typeof useGetMyPendingStagesLazyQuery>;
export type GetMyPendingStagesQueryResult = Apollo.QueryResult<Types.GetMyPendingStagesQuery, Types.GetMyPendingStagesQueryVariables>;
export const GetApplicationStageHistoryDocument = gql`
    query GetApplicationStageHistory($applicationId: ID!) @api(name: employee) {
  getApplicationStageHistory(applicationId: $applicationId) {
    uid
    level
    name
    status
    requiredApprovals
    receivedApprovals
    requiresAllApprovals
    evaluationCriteria
    isTemplate
    templateId
    createdAt
    updatedAt
    isDeleted
    canDelete
    canDisplay
    application {
      applicant {
        birthDate
        birthPlace
        certifications
        computerSkillLevel
        email
        educationLevel
        firstName
        gender
        graduationYear
        hasAcceptedDeclaration
        hasCriminalRecord
        hasPhysicalDisability
        isDeleted
        iskurRegistrationNumber
        languages
        lastName
        maritalStatus
        militaryStatus
        numberOfChildren
        phone
        preferredWorkLocation
        profession
        profilePhotoUrl
        residenceAddress
        retirementStatus
        skills
        tcNumber
        uid
        schoolNameAndDepartment
      }
      applicationNumber
      stages {
        assignedReviewers {
          email
          firstName
          lastName
        }
        comments
        score
        status
        name
        level
      }
      documents {
        url
        tag
        name
      }
    }
    reviews {
      reviewer {
        uid
        referenceId
        lastName
        firstName
        email
      }
      comments
      stageUid
    }
  }
}
    `;

/**
 * __useGetApplicationStageHistoryQuery__
 *
 * To run a query within a React component, call `useGetApplicationStageHistoryQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetApplicationStageHistoryQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetApplicationStageHistoryQuery({
 *   variables: {
 *      applicationId: // value for 'applicationId'
 *   },
 * });
 */
export function useGetApplicationStageHistoryQuery(baseOptions: Apollo.QueryHookOptions<Types.GetApplicationStageHistoryQuery, Types.GetApplicationStageHistoryQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetApplicationStageHistoryQuery, Types.GetApplicationStageHistoryQueryVariables>(GetApplicationStageHistoryDocument, options);
      }
export function useGetApplicationStageHistoryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetApplicationStageHistoryQuery, Types.GetApplicationStageHistoryQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetApplicationStageHistoryQuery, Types.GetApplicationStageHistoryQueryVariables>(GetApplicationStageHistoryDocument, options);
        }
export type GetApplicationStageHistoryQueryHookResult = ReturnType<typeof useGetApplicationStageHistoryQuery>;
export type GetApplicationStageHistoryLazyQueryHookResult = ReturnType<typeof useGetApplicationStageHistoryLazyQuery>;
export type GetApplicationStageHistoryQueryResult = Apollo.QueryResult<Types.GetApplicationStageHistoryQuery, Types.GetApplicationStageHistoryQueryVariables>;