import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const BudgetsDocument = gql`
    query Budgets($where: SiteWhere, $budgetsWhere2: BudgetWhere, $options: BudgetOptions, $budgetsAggregateWhere2: BudgetWhere, $budgetsConnectionWhere2: BudgetWhere) @api(name: generalSite) {
  budgets(where: $budgetsWhere2, options: $options) {
    name
    startDate
    endDate
    Document {
      name
      url
    }
    Site(where: $where) {
      uid
    }
    type
    accrualType
    buildingUid
    coalBurningEndDate
    coalBurningStartDate
    createdAt
    excludedResidentialGroups
    isDeleted
    uid
    totalBreakdownRepairCost
    revolvingBudget
    status
    AccrualDocument {
      fileName
      url
    }
  }
  budgetsAggregate(where: $budgetsAggregateWhere2) {
    count
  }
  budgetsConnection(where: $budgetsConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useBudgetsQuery__
 *
 * To run a query within a React component, call `useBudgetsQuery` and pass it any options that fit your needs.
 * When your component renders, `useBudgetsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useBudgetsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      budgetsWhere2: // value for 'budgetsWhere2'
 *      options: // value for 'options'
 *      budgetsAggregateWhere2: // value for 'budgetsAggregateWhere2'
 *      budgetsConnectionWhere2: // value for 'budgetsConnectionWhere2'
 *   },
 * });
 */
export function useBudgetsQuery(baseOptions?: Apollo.QueryHookOptions<Types.BudgetsQuery, Types.BudgetsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.BudgetsQuery, Types.BudgetsQueryVariables>(BudgetsDocument, options);
      }
export function useBudgetsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.BudgetsQuery, Types.BudgetsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.BudgetsQuery, Types.BudgetsQueryVariables>(BudgetsDocument, options);
        }
export type BudgetsQueryHookResult = ReturnType<typeof useBudgetsQuery>;
export type BudgetsLazyQueryHookResult = ReturnType<typeof useBudgetsLazyQuery>;
export type BudgetsQueryResult = Apollo.QueryResult<Types.BudgetsQuery, Types.BudgetsQueryVariables>;
export const UpdateBudgetsDocument = gql`
    mutation UpdateBudgets($where: BudgetWhere, $update: BudgetUpdateInput) @api(name: generalSite) {
  updateBudgets(where: $where, update: $update) {
    budgets {
      uid
      isDeleted
      createdAt
      updatedAt
      trId
      realm
      type
      name
      startDate
      endDate
      Document {
        name
        url
      }
      buildingUid
      accrualType
      coalBurningStartDate
      coalBurningEndDate
      excludedResidentialGroups
      revolvingBudget
      totalBreakdownRepairCost
      status
    }
  }
}
    `;
export type UpdateBudgetsMutationFn = Apollo.MutationFunction<Types.UpdateBudgetsMutation, Types.UpdateBudgetsMutationVariables>;

/**
 * __useUpdateBudgetsMutation__
 *
 * To run a mutation, you first call `useUpdateBudgetsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateBudgetsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateBudgetsMutation, { data, loading, error }] = useUpdateBudgetsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateBudgetsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateBudgetsMutation, Types.UpdateBudgetsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateBudgetsMutation, Types.UpdateBudgetsMutationVariables>(UpdateBudgetsDocument, options);
      }
export type UpdateBudgetsMutationHookResult = ReturnType<typeof useUpdateBudgetsMutation>;
export type UpdateBudgetsMutationResult = Apollo.MutationResult<Types.UpdateBudgetsMutation>;
export type UpdateBudgetsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateBudgetsMutation, Types.UpdateBudgetsMutationVariables>;