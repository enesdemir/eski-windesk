import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const FinanceSettingsDocument = gql`
    query FinanceSettings($where: FinanceSettingWhere) @api(name: generalSite) {
  financeSettings(where: $where) {
    cizgiSiteId
    eyLogoDebtCustomerCode
    eyLogoServiceCustomerCode
    createdAt
    uid
    isDeleted
    onlineTaxUserName
    onlineTaxPassword
    withholdingTaxStatus
    contractStartDate
    contractEndDate
  }
}
    `;

/**
 * __useFinanceSettingsQuery__
 *
 * To run a query within a React component, call `useFinanceSettingsQuery` and pass it any options that fit your needs.
 * When your component renders, `useFinanceSettingsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFinanceSettingsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useFinanceSettingsQuery(baseOptions?: Apollo.QueryHookOptions<Types.FinanceSettingsQuery, Types.FinanceSettingsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.FinanceSettingsQuery, Types.FinanceSettingsQueryVariables>(FinanceSettingsDocument, options);
      }
export function useFinanceSettingsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.FinanceSettingsQuery, Types.FinanceSettingsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.FinanceSettingsQuery, Types.FinanceSettingsQueryVariables>(FinanceSettingsDocument, options);
        }
export type FinanceSettingsQueryHookResult = ReturnType<typeof useFinanceSettingsQuery>;
export type FinanceSettingsLazyQueryHookResult = ReturnType<typeof useFinanceSettingsLazyQuery>;
export type FinanceSettingsQueryResult = Apollo.QueryResult<Types.FinanceSettingsQuery, Types.FinanceSettingsQueryVariables>;
export const HumanResourcesSettingsDocument = gql`
    query HumanResourcesSettings($where: HumanResourcesSettingWhere) @api(name: generalSite) {
  humanResourcesSettings(where: $where) {
    sgkPassword
    sgkUserName
    ssgmRegistrationNo
    bordroPlusCompanyCode
    isDeleted
    uid
  }
}
    `;

/**
 * __useHumanResourcesSettingsQuery__
 *
 * To run a query within a React component, call `useHumanResourcesSettingsQuery` and pass it any options that fit your needs.
 * When your component renders, `useHumanResourcesSettingsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useHumanResourcesSettingsQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useHumanResourcesSettingsQuery(baseOptions?: Apollo.QueryHookOptions<Types.HumanResourcesSettingsQuery, Types.HumanResourcesSettingsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.HumanResourcesSettingsQuery, Types.HumanResourcesSettingsQueryVariables>(HumanResourcesSettingsDocument, options);
      }
export function useHumanResourcesSettingsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.HumanResourcesSettingsQuery, Types.HumanResourcesSettingsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.HumanResourcesSettingsQuery, Types.HumanResourcesSettingsQueryVariables>(HumanResourcesSettingsDocument, options);
        }
export type HumanResourcesSettingsQueryHookResult = ReturnType<typeof useHumanResourcesSettingsQuery>;
export type HumanResourcesSettingsLazyQueryHookResult = ReturnType<typeof useHumanResourcesSettingsLazyQuery>;
export type HumanResourcesSettingsQueryResult = Apollo.QueryResult<Types.HumanResourcesSettingsQuery, Types.HumanResourcesSettingsQueryVariables>;