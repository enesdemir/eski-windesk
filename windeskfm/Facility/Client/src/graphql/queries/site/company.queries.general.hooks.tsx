import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CompaniesDocument = gql`
    query Companies($options: CompanyOptions, $where: CompanyWhere, $companiesConnectionWhere2: CompanyWhere, $companyContactPersonWhere2: CompanyContactPersonWhere, $bankAccountWhere2: BankAccountWhere, $bankAccountConnectionWhere2: CompanyBankAccountConnectionWhere, $companyContactPersonConnectionWhere2: CompanyCompanyContactPersonConnectionWhere) @api(name: generalSite) {
  companies(options: $options, where: $where) {
    uid
    isDeleted
    createdAt
    updatedAt
    trId
    realm
    VKN_TCKN
    commercialTitle
    businessAddress
    taxOffice
    mersisNumber
    chamberRegistrationNumber
    tradeRegistryNumber
    companyType
    phone
    email
    BankAccount(where: $bankAccountWhere2) {
      uid
      isDeleted
      createdAt
      updatedAt
      trId
      realm
      accountName
      accountNumber
      iban
      bankName
      branchCity
      branchName
      branchCode
      openingDate
      closingDate
      faxAddress
      posType
      transactionFee
      blockedDays
      merchantNumber
      BankAccountType {
        name
        uid
        isDeleted
      }
    }
    CompanyContactPerson(where: $companyContactPersonWhere2) {
      uid
      email
      firstName
      lastName
      isDeleted
      jobTitle
      phone
    }
    Document {
      name
      url
      fileName
    }
    BankAccountConnection(where: $bankAccountConnectionWhere2) {
      totalCount
    }
    CompanyContactPersonConnection(where: $companyContactPersonConnectionWhere2) {
      totalCount
    }
  }
  companiesConnection(where: $companiesConnectionWhere2) {
    totalCount
  }
}
    `;

/**
 * __useCompaniesQuery__
 *
 * To run a query within a React component, call `useCompaniesQuery` and pass it any options that fit your needs.
 * When your component renders, `useCompaniesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCompaniesQuery({
 *   variables: {
 *      options: // value for 'options'
 *      where: // value for 'where'
 *      companiesConnectionWhere2: // value for 'companiesConnectionWhere2'
 *      companyContactPersonWhere2: // value for 'companyContactPersonWhere2'
 *      bankAccountWhere2: // value for 'bankAccountWhere2'
 *      bankAccountConnectionWhere2: // value for 'bankAccountConnectionWhere2'
 *      companyContactPersonConnectionWhere2: // value for 'companyContactPersonConnectionWhere2'
 *   },
 * });
 */
export function useCompaniesQuery(baseOptions?: Apollo.QueryHookOptions<Types.CompaniesQuery, Types.CompaniesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CompaniesQuery, Types.CompaniesQueryVariables>(CompaniesDocument, options);
      }
export function useCompaniesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CompaniesQuery, Types.CompaniesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CompaniesQuery, Types.CompaniesQueryVariables>(CompaniesDocument, options);
        }
export type CompaniesQueryHookResult = ReturnType<typeof useCompaniesQuery>;
export type CompaniesLazyQueryHookResult = ReturnType<typeof useCompaniesLazyQuery>;
export type CompaniesQueryResult = Apollo.QueryResult<Types.CompaniesQuery, Types.CompaniesQueryVariables>;