import * as Types from '../../types/employee.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const EmployeesDocument = gql`
    query Employees($where: EmployeeWhere, $options: EmployeeOptions, $employeesConnectionWhere2: EmployeeWhere, $imageOfEmployeeWhere2: ImageWhere, $cardOfEmployeeWhere2: EmployeeCardWhere, $userOfEmployeeWhere2: UserWhere, $statuOfEmployeeConnectionWhere2: EmployeeStatuOfEmployeeConnectionWhere, $attachedImagesWhere2: ImageWhere, $attachedDocumentsWhere2: DocumentWhere, $workSpacesConnectionWhere2: EmployeeWorkSpacesConnectionWhere, $requestTypesConnectionWhere3: VirtualWorkSpaceRequestTypesConnectionWhere) @api(name: generalEmployee) {
  employees(where: $where, options: $options) {
    employeeCategoryStr
    company
    Company {
      uid
      name
      Logo {
        url
        uid
      }
    }
    firstName
    firstName_ar
    lastName
    lastName_ar
    jobTitle
    jobTitle_ar
    email
    department
    phone
    tag
    uid
    pid
    tckn
    gender
    imageOfEmployee(where: $imageOfEmployeeWhere2) {
      uid
      key
      url
      name
    }
    cardOfEmployee(where: $cardOfEmployeeWhere2) {
      cardNumber
      uid
    }
    userOfEmployee(where: $userOfEmployeeWhere2) {
      uid
      referenceId
    }
    statuOfEmployeeConnection(where: $statuOfEmployeeConnectionWhere2) {
      edges {
        node {
          code
          key
          name
          uid
          activePointer
        }
      }
    }
    attachedImages(where: $attachedImagesWhere2) {
      uid
      url
      key
      name
      labels
    }
    attachedDocuments(where: $attachedDocumentsWhere2) {
      uid
      url
      key
      name
      labels
    }
    workSpacesConnection(where: $workSpacesConnectionWhere2) {
      edges {
        node {
          key
          uid
          referenceId
          requestTypesConnection(where: $requestTypesConnectionWhere3) {
            edges {
              node {
                key
                uid
                referenceId
                referenceCode
                language
              }
            }
          }
        }
      }
    }
  }
  employeesConnection(where: $employeesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useEmployeesQuery__
 *
 * To run a query within a React component, call `useEmployeesQuery` and pass it any options that fit your needs.
 * When your component renders, `useEmployeesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEmployeesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      employeesConnectionWhere2: // value for 'employeesConnectionWhere2'
 *      imageOfEmployeeWhere2: // value for 'imageOfEmployeeWhere2'
 *      cardOfEmployeeWhere2: // value for 'cardOfEmployeeWhere2'
 *      userOfEmployeeWhere2: // value for 'userOfEmployeeWhere2'
 *      statuOfEmployeeConnectionWhere2: // value for 'statuOfEmployeeConnectionWhere2'
 *      attachedImagesWhere2: // value for 'attachedImagesWhere2'
 *      attachedDocumentsWhere2: // value for 'attachedDocumentsWhere2'
 *      workSpacesConnectionWhere2: // value for 'workSpacesConnectionWhere2'
 *      requestTypesConnectionWhere3: // value for 'requestTypesConnectionWhere3'
 *   },
 * });
 */
export function useEmployeesQuery(baseOptions?: Apollo.QueryHookOptions<Types.EmployeesQuery, Types.EmployeesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EmployeesQuery, Types.EmployeesQueryVariables>(EmployeesDocument, options);
      }
export function useEmployeesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EmployeesQuery, Types.EmployeesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EmployeesQuery, Types.EmployeesQueryVariables>(EmployeesDocument, options);
        }
export type EmployeesQueryHookResult = ReturnType<typeof useEmployeesQuery>;
export type EmployeesLazyQueryHookResult = ReturnType<typeof useEmployeesLazyQuery>;
export type EmployeesQueryResult = Apollo.QueryResult<Types.EmployeesQuery, Types.EmployeesQueryVariables>;
export const CheckEmployeeTcknDocument = gql`
    query CheckEmployeeTckn($where: EmployeeWhere) @api(name: generalEmployee) {
  employees(where: $where) {
    uid
    tckn
  }
}
    `;

/**
 * __useCheckEmployeeTcknQuery__
 *
 * To run a query within a React component, call `useCheckEmployeeTcknQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckEmployeeTcknQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckEmployeeTcknQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useCheckEmployeeTcknQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckEmployeeTcknQuery, Types.CheckEmployeeTcknQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckEmployeeTcknQuery, Types.CheckEmployeeTcknQueryVariables>(CheckEmployeeTcknDocument, options);
      }
export function useCheckEmployeeTcknLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckEmployeeTcknQuery, Types.CheckEmployeeTcknQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckEmployeeTcknQuery, Types.CheckEmployeeTcknQueryVariables>(CheckEmployeeTcknDocument, options);
        }
export type CheckEmployeeTcknQueryHookResult = ReturnType<typeof useCheckEmployeeTcknQuery>;
export type CheckEmployeeTcknLazyQueryHookResult = ReturnType<typeof useCheckEmployeeTcknLazyQuery>;
export type CheckEmployeeTcknQueryResult = Apollo.QueryResult<Types.CheckEmployeeTcknQuery, Types.CheckEmployeeTcknQueryVariables>;
export const CheckEmployeeTcknPhoneDocument = gql`
    query CheckEmployeeTcknPhone($tckn: String, $phone: String, $excludeUid: ID) @api(name: generalEmployee) {
  employees(
    where: {isDeleted: false, AND: [{OR: [{tckn: $tckn}, {phone: $phone}]}, {uid_NOT: $excludeUid}]}
  ) {
    uid
    tckn
    phone
  }
}
    `;

/**
 * __useCheckEmployeeTcknPhoneQuery__
 *
 * To run a query within a React component, call `useCheckEmployeeTcknPhoneQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckEmployeeTcknPhoneQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckEmployeeTcknPhoneQuery({
 *   variables: {
 *      tckn: // value for 'tckn'
 *      phone: // value for 'phone'
 *      excludeUid: // value for 'excludeUid'
 *   },
 * });
 */
export function useCheckEmployeeTcknPhoneQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckEmployeeTcknPhoneQuery, Types.CheckEmployeeTcknPhoneQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckEmployeeTcknPhoneQuery, Types.CheckEmployeeTcknPhoneQueryVariables>(CheckEmployeeTcknPhoneDocument, options);
      }
export function useCheckEmployeeTcknPhoneLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckEmployeeTcknPhoneQuery, Types.CheckEmployeeTcknPhoneQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckEmployeeTcknPhoneQuery, Types.CheckEmployeeTcknPhoneQueryVariables>(CheckEmployeeTcknPhoneDocument, options);
        }
export type CheckEmployeeTcknPhoneQueryHookResult = ReturnType<typeof useCheckEmployeeTcknPhoneQuery>;
export type CheckEmployeeTcknPhoneLazyQueryHookResult = ReturnType<typeof useCheckEmployeeTcknPhoneLazyQuery>;
export type CheckEmployeeTcknPhoneQueryResult = Apollo.QueryResult<Types.CheckEmployeeTcknPhoneQuery, Types.CheckEmployeeTcknPhoneQueryVariables>;
export const EmployeesListDocument = gql`
    query EmployeesList($where: EmployeeWhere, $options: EmployeeOptions, $employeesConnectionWhere2: EmployeeWhere, $statuOfEmployeeConnectionWhere2: EmployeeStatuOfEmployeeConnectionWhere) @api(name: generalEmployee) {
  employees(where: $where, options: $options) {
    employeeCategoryStr
    company
    Company {
      uid
      name
      Logo {
        url
        uid
      }
    }
    firstName
    firstName_ar
    lastName
    lastName_ar
    jobTitle
    jobTitle_ar
    email
    department
    phone
    tag
    uid
    pid
    tckn
    gender
    statuOfEmployeeConnection(where: $statuOfEmployeeConnectionWhere2) {
      edges {
        node {
          code
          key
          name
          uid
          activePointer
        }
      }
    }
  }
  employeesConnection(where: $employeesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useEmployeesListQuery__
 *
 * To run a query within a React component, call `useEmployeesListQuery` and pass it any options that fit your needs.
 * When your component renders, `useEmployeesListQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEmployeesListQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      employeesConnectionWhere2: // value for 'employeesConnectionWhere2'
 *      statuOfEmployeeConnectionWhere2: // value for 'statuOfEmployeeConnectionWhere2'
 *   },
 * });
 */
export function useEmployeesListQuery(baseOptions?: Apollo.QueryHookOptions<Types.EmployeesListQuery, Types.EmployeesListQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EmployeesListQuery, Types.EmployeesListQueryVariables>(EmployeesListDocument, options);
      }
export function useEmployeesListLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EmployeesListQuery, Types.EmployeesListQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EmployeesListQuery, Types.EmployeesListQueryVariables>(EmployeesListDocument, options);
        }
export type EmployeesListQueryHookResult = ReturnType<typeof useEmployeesListQuery>;
export type EmployeesListLazyQueryHookResult = ReturnType<typeof useEmployeesListLazyQuery>;
export type EmployeesListQueryResult = Apollo.QueryResult<Types.EmployeesListQuery, Types.EmployeesListQueryVariables>;
export const EmployeeCardTemplatesDocument = gql`
    query EmployeeCardTemplates @api(name: generalEmployee) {
  employeeCardTemplates {
    uid
    name
    templateSchema
    isDeleted
    BackgroundImage {
      url
    }
  }
}
    `;

/**
 * __useEmployeeCardTemplatesQuery__
 *
 * To run a query within a React component, call `useEmployeeCardTemplatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useEmployeeCardTemplatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEmployeeCardTemplatesQuery({
 *   variables: {
 *   },
 * });
 */
export function useEmployeeCardTemplatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.EmployeeCardTemplatesQuery, Types.EmployeeCardTemplatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EmployeeCardTemplatesQuery, Types.EmployeeCardTemplatesQueryVariables>(EmployeeCardTemplatesDocument, options);
      }
export function useEmployeeCardTemplatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EmployeeCardTemplatesQuery, Types.EmployeeCardTemplatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EmployeeCardTemplatesQuery, Types.EmployeeCardTemplatesQueryVariables>(EmployeeCardTemplatesDocument, options);
        }
export type EmployeeCardTemplatesQueryHookResult = ReturnType<typeof useEmployeeCardTemplatesQuery>;
export type EmployeeCardTemplatesLazyQueryHookResult = ReturnType<typeof useEmployeeCardTemplatesLazyQuery>;
export type EmployeeCardTemplatesQueryResult = Apollo.QueryResult<Types.EmployeeCardTemplatesQuery, Types.EmployeeCardTemplatesQueryVariables>;
export const EmployeeIdCardsDocument = gql`
    query EmployeeIdCards($where: EmployeeCardWhere, $options: EmployeeCardOptions) @api(name: generalEmployee) {
  employeeCards(where: $where, options: $options) {
    uid
    canDelete
    canDisplay
    cardNumber
    createdAt
    description
    isActive
    isDeleted
    key
    pid
    tag
    updatedAt
    deactivationReason
    usingOfEmployee {
      uid
      phone
      name
      lastName
      firstName
      pid
      jobTitle
      Company {
        name
      }
    }
  }
  employeeCardsAggregate(where: $where) {
    count
  }
}
    `;

/**
 * __useEmployeeIdCardsQuery__
 *
 * To run a query within a React component, call `useEmployeeIdCardsQuery` and pass it any options that fit your needs.
 * When your component renders, `useEmployeeIdCardsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEmployeeIdCardsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useEmployeeIdCardsQuery(baseOptions?: Apollo.QueryHookOptions<Types.EmployeeIdCardsQuery, Types.EmployeeIdCardsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EmployeeIdCardsQuery, Types.EmployeeIdCardsQueryVariables>(EmployeeIdCardsDocument, options);
      }
export function useEmployeeIdCardsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EmployeeIdCardsQuery, Types.EmployeeIdCardsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EmployeeIdCardsQuery, Types.EmployeeIdCardsQueryVariables>(EmployeeIdCardsDocument, options);
        }
export type EmployeeIdCardsQueryHookResult = ReturnType<typeof useEmployeeIdCardsQuery>;
export type EmployeeIdCardsLazyQueryHookResult = ReturnType<typeof useEmployeeIdCardsLazyQuery>;
export type EmployeeIdCardsQueryResult = Apollo.QueryResult<Types.EmployeeIdCardsQuery, Types.EmployeeIdCardsQueryVariables>;