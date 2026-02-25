import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SetUserDefaultLocationDocument = gql`
    mutation SetUserDefaultLocation($setDefaultLocationInput: SetDefaultLocationInput!) @api(name: workspace) {
  setDefaultLocation(setDefaultLocationInput: $setDefaultLocationInput)
}
    `;
export type SetUserDefaultLocationMutationFn = Apollo.MutationFunction<Types.SetUserDefaultLocationMutation, Types.SetUserDefaultLocationMutationVariables>;

/**
 * __useSetUserDefaultLocationMutation__
 *
 * To run a mutation, you first call `useSetUserDefaultLocationMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useSetUserDefaultLocationMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [setUserDefaultLocationMutation, { data, loading, error }] = useSetUserDefaultLocationMutation({
 *   variables: {
 *      setDefaultLocationInput: // value for 'setDefaultLocationInput'
 *   },
 * });
 */
export function useSetUserDefaultLocationMutation(baseOptions?: Apollo.MutationHookOptions<Types.SetUserDefaultLocationMutation, Types.SetUserDefaultLocationMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.SetUserDefaultLocationMutation, Types.SetUserDefaultLocationMutationVariables>(SetUserDefaultLocationDocument, options);
      }
export type SetUserDefaultLocationMutationHookResult = ReturnType<typeof useSetUserDefaultLocationMutation>;
export type SetUserDefaultLocationMutationResult = Apollo.MutationResult<Types.SetUserDefaultLocationMutation>;
export type SetUserDefaultLocationMutationOptions = Apollo.BaseMutationOptions<Types.SetUserDefaultLocationMutation, Types.SetUserDefaultLocationMutationVariables>;