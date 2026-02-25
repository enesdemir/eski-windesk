import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const ExpensesDocument = gql`
    query Expenses($where: ExpenseWhere, $expensesConnectionWhere2: ExpenseWhere, $options: ExpenseOptions) @api(name: generalSite) {
  expenses(where: $where, options: $options) {
    amount
    totalCost
    budgetSubUid
    Budget {
      uid
      name
      endDate
      startDate
    }
    uid
    category
    createdAt
    mainCategory
    unitPrice
    priceIncreaseRate
    numberofBlocks
    numberofApartments
    numberOfCaretakerApartments
    monthsForFuelUsage
    dueDate
    estimatedFuelConsumption
    estimatedFuelCost
    estimatedWaterConsumptionLimit
    description
    dailyPowerConsumption
    pestControlAndLandscapingMaintenance
    scheduledDay
    totalLandscapeArea
    vacantCaretakerApartmentConsumptionPercentage
    vacantCaretakerApartments
    waterRequirementforLandscapeArea
    calculationRate
    costType
    commonAreaTotalPower
    amountIncludingVAT
    usageLimit
  }
  expensesConnection(where: $expensesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useExpensesQuery__
 *
 * To run a query within a React component, call `useExpensesQuery` and pass it any options that fit your needs.
 * When your component renders, `useExpensesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useExpensesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      expensesConnectionWhere2: // value for 'expensesConnectionWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useExpensesQuery(baseOptions?: Apollo.QueryHookOptions<Types.ExpensesQuery, Types.ExpensesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ExpensesQuery, Types.ExpensesQueryVariables>(ExpensesDocument, options);
      }
export function useExpensesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ExpensesQuery, Types.ExpensesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ExpensesQuery, Types.ExpensesQueryVariables>(ExpensesDocument, options);
        }
export type ExpensesQueryHookResult = ReturnType<typeof useExpensesQuery>;
export type ExpensesLazyQueryHookResult = ReturnType<typeof useExpensesLazyQuery>;
export type ExpensesQueryResult = Apollo.QueryResult<Types.ExpensesQuery, Types.ExpensesQueryVariables>;