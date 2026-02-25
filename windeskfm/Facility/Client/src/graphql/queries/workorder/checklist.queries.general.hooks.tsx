import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const ChecklistsDocument = gql`
    query Checklists($where: CheckListMainWhere, $parentOfCheckListWhere2: CheckListWhere, $options: CheckListOptions, $parentOfCheckListAggregateWhere2: CheckListWhere, $checkListTypeConnectionWhere2: CheckListCheckListTypeConnectionWhere) @api(name: generalWorkspace) {
  checkListMains(where: $where) {
    parentOfCheckList(where: $parentOfCheckListWhere2, options: $options) {
      createdAt
      description
      id
      labels
      name
      tag
      key
      estimatedTime
      timeType
      versionNo
      validityStatus
      isActive
      checkListTypeConnection {
        edges {
          node {
            name
            code
            key
          }
        }
      }
    }
    parentOfCheckListAggregate(where: $parentOfCheckListAggregateWhere2) {
      count
    }
  }
}
    `;

/**
 * __useChecklistsQuery__
 *
 * To run a query within a React component, call `useChecklistsQuery` and pass it any options that fit your needs.
 * When your component renders, `useChecklistsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useChecklistsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfCheckListWhere2: // value for 'parentOfCheckListWhere2'
 *      options: // value for 'options'
 *      parentOfCheckListAggregateWhere2: // value for 'parentOfCheckListAggregateWhere2'
 *      checkListTypeConnectionWhere2: // value for 'checkListTypeConnectionWhere2'
 *   },
 * });
 */
export function useChecklistsQuery(baseOptions?: Apollo.QueryHookOptions<Types.ChecklistsQuery, Types.ChecklistsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ChecklistsQuery, Types.ChecklistsQueryVariables>(ChecklistsDocument, options);
      }
export function useChecklistsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ChecklistsQuery, Types.ChecklistsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ChecklistsQuery, Types.ChecklistsQueryVariables>(ChecklistsDocument, options);
        }
export type ChecklistsQueryHookResult = ReturnType<typeof useChecklistsQuery>;
export type ChecklistsLazyQueryHookResult = ReturnType<typeof useChecklistsLazyQuery>;
export type ChecklistsQueryResult = Apollo.QueryResult<Types.ChecklistsQuery, Types.ChecklistsQueryVariables>;
export const CheckItemsDocument = gql`
    query CheckItems($where: CheckListWhere, $includesOfCheckItemsWhere2: CheckItemWhere, $options: CheckItemOptions, $checkListMainsWhere2: CheckListMainWhere) @api(name: generalWorkspace) {
  checkListMains(where: $checkListMainsWhere2) {
    parentOfCheckList(where: $where) {
      id
      labels
      key
      name
      checkItemOrder
      includesOfCheckItems(where: $includesOfCheckItemsWhere2, options: $options) {
        id
        labels
        createdAt
        description
        documentRequired
        isRequired
        inputType
        isActive
        key
        name
        photoRequired
        tag
        sortUUID
      }
      includesOfCheckItemsAggregate {
        count
      }
    }
  }
}
    `;

/**
 * __useCheckItemsQuery__
 *
 * To run a query within a React component, call `useCheckItemsQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckItemsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckItemsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      includesOfCheckItemsWhere2: // value for 'includesOfCheckItemsWhere2'
 *      options: // value for 'options'
 *      checkListMainsWhere2: // value for 'checkListMainsWhere2'
 *   },
 * });
 */
export function useCheckItemsQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckItemsQuery, Types.CheckItemsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckItemsQuery, Types.CheckItemsQueryVariables>(CheckItemsDocument, options);
      }
export function useCheckItemsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckItemsQuery, Types.CheckItemsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckItemsQuery, Types.CheckItemsQueryVariables>(CheckItemsDocument, options);
        }
export type CheckItemsQueryHookResult = ReturnType<typeof useCheckItemsQuery>;
export type CheckItemsLazyQueryHookResult = ReturnType<typeof useCheckItemsLazyQuery>;
export type CheckItemsQueryResult = Apollo.QueryResult<Types.CheckItemsQuery, Types.CheckItemsQueryVariables>;
export const HasRegulationsDocument = gql`
    query HasRegulations($where: CheckListWhere, $hasRegulationsWhere2: RegulationWhere, $options: RegulationOptions) @api(name: generalWorkspace) {
  checkListMains {
    parentOfCheckList(where: $where) {
      hasRegulations(where: $hasRegulationsWhere2, options: $options) {
        id
        labels
        createdAt
        description
        isActive
        key
        name
        tag
      }
    }
  }
}
    `;

/**
 * __useHasRegulationsQuery__
 *
 * To run a query within a React component, call `useHasRegulationsQuery` and pass it any options that fit your needs.
 * When your component renders, `useHasRegulationsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useHasRegulationsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      hasRegulationsWhere2: // value for 'hasRegulationsWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useHasRegulationsQuery(baseOptions?: Apollo.QueryHookOptions<Types.HasRegulationsQuery, Types.HasRegulationsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.HasRegulationsQuery, Types.HasRegulationsQueryVariables>(HasRegulationsDocument, options);
      }
export function useHasRegulationsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.HasRegulationsQuery, Types.HasRegulationsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.HasRegulationsQuery, Types.HasRegulationsQueryVariables>(HasRegulationsDocument, options);
        }
export type HasRegulationsQueryHookResult = ReturnType<typeof useHasRegulationsQuery>;
export type HasRegulationsLazyQueryHookResult = ReturnType<typeof useHasRegulationsLazyQuery>;
export type HasRegulationsQueryResult = Apollo.QueryResult<Types.HasRegulationsQuery, Types.HasRegulationsQueryVariables>;