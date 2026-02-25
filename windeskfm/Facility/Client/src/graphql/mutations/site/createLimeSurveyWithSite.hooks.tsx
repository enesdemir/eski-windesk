import * as Types from '../../types/site.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const CreateLimeSurveyDocument = gql`
    mutation CreateLimeSurvey($input: createLimeSurveyInput) @api(name: site) {
  createLimeSurvey(input: $input) {
    gsid
    sid
    active
    startDate
    expires
    surveyls_title
    url
    Site {
      name
      referenceUid
    }
  }
}
    `;
export type CreateLimeSurveyMutationFn = Apollo.MutationFunction<Types.CreateLimeSurveyMutation, Types.CreateLimeSurveyMutationVariables>;

/**
 * __useCreateLimeSurveyMutation__
 *
 * To run a mutation, you first call `useCreateLimeSurveyMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useCreateLimeSurveyMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [createLimeSurveyMutation, { data, loading, error }] = useCreateLimeSurveyMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useCreateLimeSurveyMutation(baseOptions?: Apollo.MutationHookOptions<Types.CreateLimeSurveyMutation, Types.CreateLimeSurveyMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.CreateLimeSurveyMutation, Types.CreateLimeSurveyMutationVariables>(CreateLimeSurveyDocument, options);
      }
export type CreateLimeSurveyMutationHookResult = ReturnType<typeof useCreateLimeSurveyMutation>;
export type CreateLimeSurveyMutationResult = Apollo.MutationResult<Types.CreateLimeSurveyMutation>;
export type CreateLimeSurveyMutationOptions = Apollo.BaseMutationOptions<Types.CreateLimeSurveyMutation, Types.CreateLimeSurveyMutationVariables>;