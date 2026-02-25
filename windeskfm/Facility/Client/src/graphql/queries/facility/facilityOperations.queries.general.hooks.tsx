import * as Types from '../../types/facility.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const FacilityOperationsMainsDocument = gql`
    query FacilityOperationsMains($where: FacilityOperationsMainWhere, $parentOfFacilityOperationsWhere2: FacilityOperationWhere) @api(name: generalFacility) {
  facilityOperationsMains(where: $where) {
    parentOfFacilityOperations(where: $parentOfFacilityOperationsWhere2) {
      name
      operation_type
      key
      isDone
      createdAt
      updatedAt
    }
  }
}
    `;

/**
 * __useFacilityOperationsMainsQuery__
 *
 * To run a query within a React component, call `useFacilityOperationsMainsQuery` and pass it any options that fit your needs.
 * When your component renders, `useFacilityOperationsMainsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFacilityOperationsMainsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfFacilityOperationsWhere2: // value for 'parentOfFacilityOperationsWhere2'
 *   },
 * });
 */
export function useFacilityOperationsMainsQuery(baseOptions?: Apollo.QueryHookOptions<Types.FacilityOperationsMainsQuery, Types.FacilityOperationsMainsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.FacilityOperationsMainsQuery, Types.FacilityOperationsMainsQueryVariables>(FacilityOperationsMainsDocument, options);
      }
export function useFacilityOperationsMainsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.FacilityOperationsMainsQuery, Types.FacilityOperationsMainsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.FacilityOperationsMainsQuery, Types.FacilityOperationsMainsQueryVariables>(FacilityOperationsMainsDocument, options);
        }
export type FacilityOperationsMainsQueryHookResult = ReturnType<typeof useFacilityOperationsMainsQuery>;
export type FacilityOperationsMainsLazyQueryHookResult = ReturnType<typeof useFacilityOperationsMainsLazyQuery>;
export type FacilityOperationsMainsQueryResult = Apollo.QueryResult<Types.FacilityOperationsMainsQuery, Types.FacilityOperationsMainsQueryVariables>;
export const DivideOperationsDocument = gql`
    query DivideOperations($where: DivideOperationWhere, $changedComponentsConnectionWhere2: DivideOperationChangedComponentsConnectionWhere) @api(name: generalFacility) {
  divideOperations(where: $where) {
    key
    isDone
    createdAt
    updatedAt
    isComponentsChanged
    new_space_codes
    operation_type
    name
    divided_space_code
    changedComponentsConnection(where: $changedComponentsConnectionWhere2) {
      edges {
        node {
          isDeleted
          isDesigoComponent
          key
          tagNumber
        }
        newSpaceCode
        isDeleted
      }
    }
  }
}
    `;

/**
 * __useDivideOperationsQuery__
 *
 * To run a query within a React component, call `useDivideOperationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useDivideOperationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useDivideOperationsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      changedComponentsConnectionWhere2: // value for 'changedComponentsConnectionWhere2'
 *   },
 * });
 */
export function useDivideOperationsQuery(baseOptions?: Apollo.QueryHookOptions<Types.DivideOperationsQuery, Types.DivideOperationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.DivideOperationsQuery, Types.DivideOperationsQueryVariables>(DivideOperationsDocument, options);
      }
export function useDivideOperationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.DivideOperationsQuery, Types.DivideOperationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.DivideOperationsQuery, Types.DivideOperationsQueryVariables>(DivideOperationsDocument, options);
        }
export type DivideOperationsQueryHookResult = ReturnType<typeof useDivideOperationsQuery>;
export type DivideOperationsLazyQueryHookResult = ReturnType<typeof useDivideOperationsLazyQuery>;
export type DivideOperationsQueryResult = Apollo.QueryResult<Types.DivideOperationsQuery, Types.DivideOperationsQueryVariables>;