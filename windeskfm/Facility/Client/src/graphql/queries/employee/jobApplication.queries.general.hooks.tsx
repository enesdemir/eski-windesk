import * as Types from '../../types/employee.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const ApplicationsDocument = gql`
    query Applications($where: ApplicationWhere, $options: ApplicationOptions, $documentsWhere2: DocumentWhere) @api(name: generalEmployee) {
  applications(where: $where, options: $options) {
    uid
    applicationNumber
    status
    priority
    createdAt
    submittedAt
    targetPosition
    targetPositionType
    targetDepartment
    targetWorkLocation
    applicant {
      uid
      email
      firstName
      nationality
      tcNumber
      phone
      lastName
      gender
      birthDate
      maritalStatus
      isDeleted
      residenceAddress
      birthPlace
      militaryStatus
      educationLevel
      graduationYear
      schoolNameAndDepartment
      computerSkillLevel
      preferredWorkLocation
      retirementStatus
      hasCriminalRecord
      hasPhysicalDisability
      languages
      certifications
      skills
      numberOfChildren
      profession
      profilePhotoUrl
    }
    documents(where: $documentsWhere2) {
      name
      fileSize
      uid
      url
      documentType
      tag
    }
  }
}
    `;

/**
 * __useApplicationsQuery__
 *
 * To run a query within a React component, call `useApplicationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useApplicationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useApplicationsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      documentsWhere2: // value for 'documentsWhere2'
 *   },
 * });
 */
export function useApplicationsQuery(baseOptions?: Apollo.QueryHookOptions<Types.ApplicationsQuery, Types.ApplicationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ApplicationsQuery, Types.ApplicationsQueryVariables>(ApplicationsDocument, options);
      }
export function useApplicationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ApplicationsQuery, Types.ApplicationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ApplicationsQuery, Types.ApplicationsQueryVariables>(ApplicationsDocument, options);
        }
export type ApplicationsQueryHookResult = ReturnType<typeof useApplicationsQuery>;
export type ApplicationsLazyQueryHookResult = ReturnType<typeof useApplicationsLazyQuery>;
export type ApplicationsQueryResult = Apollo.QueryResult<Types.ApplicationsQuery, Types.ApplicationsQueryVariables>;
export const JobApplicationDocumentsDocument = gql`
    query JobApplicationDocuments($where: ApplicationWhere, $documentsWhere2: DocumentWhere) @api(name: generalEmployee) {
  applications(where: $where) {
    documents(where: $documentsWhere2) {
      uid
      tag
      name
      labels
      key
      url
      description
      documentType
      isDeleted
    }
  }
}
    `;

/**
 * __useJobApplicationDocumentsQuery__
 *
 * To run a query within a React component, call `useJobApplicationDocumentsQuery` and pass it any options that fit your needs.
 * When your component renders, `useJobApplicationDocumentsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useJobApplicationDocumentsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      documentsWhere2: // value for 'documentsWhere2'
 *   },
 * });
 */
export function useJobApplicationDocumentsQuery(baseOptions?: Apollo.QueryHookOptions<Types.JobApplicationDocumentsQuery, Types.JobApplicationDocumentsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.JobApplicationDocumentsQuery, Types.JobApplicationDocumentsQueryVariables>(JobApplicationDocumentsDocument, options);
      }
export function useJobApplicationDocumentsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.JobApplicationDocumentsQuery, Types.JobApplicationDocumentsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.JobApplicationDocumentsQuery, Types.JobApplicationDocumentsQueryVariables>(JobApplicationDocumentsDocument, options);
        }
export type JobApplicationDocumentsQueryHookResult = ReturnType<typeof useJobApplicationDocumentsQuery>;
export type JobApplicationDocumentsLazyQueryHookResult = ReturnType<typeof useJobApplicationDocumentsLazyQuery>;
export type JobApplicationDocumentsQueryResult = Apollo.QueryResult<Types.JobApplicationDocumentsQuery, Types.JobApplicationDocumentsQueryVariables>;
export const GetAssignedStageReviewersDocument = gql`
    query GetAssignedStageReviewers($where: ApprovalStageWhere!, $assignedReviewersWhere2: VirtualUserWhere, $assignedReviewersConnectionWhere2: ApprovalStageAssignedReviewersConnectionWhere) @api(name: generalEmployee) {
  approvalStages(where: $where) {
    uid
    assignedReviewers(where: $assignedReviewersWhere2) {
      uid
      referenceId
      firstName
      lastName
      email
      role
      department
      isDeleted
    }
    assignedReviewersConnection(where: $assignedReviewersConnectionWhere2) {
      edges {
        properties {
          isDeleted
        }
      }
    }
  }
}
    `;

/**
 * __useGetAssignedStageReviewersQuery__
 *
 * To run a query within a React component, call `useGetAssignedStageReviewersQuery` and pass it any options that fit your needs.
 * When your component renders, `useGetAssignedStageReviewersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useGetAssignedStageReviewersQuery({
 *   variables: {
 *      where: // value for 'where'
 *      assignedReviewersWhere2: // value for 'assignedReviewersWhere2'
 *      assignedReviewersConnectionWhere2: // value for 'assignedReviewersConnectionWhere2'
 *   },
 * });
 */
export function useGetAssignedStageReviewersQuery(baseOptions: Apollo.QueryHookOptions<Types.GetAssignedStageReviewersQuery, Types.GetAssignedStageReviewersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.GetAssignedStageReviewersQuery, Types.GetAssignedStageReviewersQueryVariables>(GetAssignedStageReviewersDocument, options);
      }
export function useGetAssignedStageReviewersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.GetAssignedStageReviewersQuery, Types.GetAssignedStageReviewersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.GetAssignedStageReviewersQuery, Types.GetAssignedStageReviewersQueryVariables>(GetAssignedStageReviewersDocument, options);
        }
export type GetAssignedStageReviewersQueryHookResult = ReturnType<typeof useGetAssignedStageReviewersQuery>;
export type GetAssignedStageReviewersLazyQueryHookResult = ReturnType<typeof useGetAssignedStageReviewersLazyQuery>;
export type GetAssignedStageReviewersQueryResult = Apollo.QueryResult<Types.GetAssignedStageReviewersQuery, Types.GetAssignedStageReviewersQueryVariables>;