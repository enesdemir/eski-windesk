import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateCompaniesDocument = gql`
    mutation UpdateCompanies($where: CompanyWhere, $update: CompanyUpdateInput) @api(name: generalSite) {
  updateCompanies(where: $where, update: $update) {
    companies {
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
      Document {
        name
        fileName
        url
      }
    }
  }
}
    `;
export type UpdateCompaniesMutationFn = Apollo.MutationFunction<Types.UpdateCompaniesMutation, Types.UpdateCompaniesMutationVariables>;

/**
 * __useUpdateCompaniesMutation__
 *
 * To run a mutation, you first call `useUpdateCompaniesMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateCompaniesMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateCompaniesMutation, { data, loading, error }] = useUpdateCompaniesMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateCompaniesMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateCompaniesMutation, Types.UpdateCompaniesMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateCompaniesMutation, Types.UpdateCompaniesMutationVariables>(UpdateCompaniesDocument, options);
      }
export type UpdateCompaniesMutationHookResult = ReturnType<typeof useUpdateCompaniesMutation>;
export type UpdateCompaniesMutationResult = Apollo.MutationResult<Types.UpdateCompaniesMutation>;
export type UpdateCompaniesMutationOptions = Apollo.BaseMutationOptions<Types.UpdateCompaniesMutation, Types.UpdateCompaniesMutationVariables>;