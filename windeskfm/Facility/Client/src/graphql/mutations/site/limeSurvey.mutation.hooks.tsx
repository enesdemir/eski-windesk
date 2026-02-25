import * as Types from '../../types/site.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const GetLimeSurveysDocument = gql`
    mutation GetLimeSurveys @api(name: site) {
  getLimeSurveys {
    data {
      surveys
    }
  }
}
    `;
export type GetLimeSurveysMutationFn = Apollo.MutationFunction<Types.GetLimeSurveysMutation, Types.GetLimeSurveysMutationVariables>;

/**
 * __useGetLimeSurveysMutation__
 *
 * To run a mutation, you first call `useGetLimeSurveysMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useGetLimeSurveysMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [getLimeSurveysMutation, { data, loading, error }] = useGetLimeSurveysMutation({
 *   variables: {
 *   },
 * });
 */
export function useGetLimeSurveysMutation(baseOptions?: Apollo.MutationHookOptions<Types.GetLimeSurveysMutation, Types.GetLimeSurveysMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.GetLimeSurveysMutation, Types.GetLimeSurveysMutationVariables>(GetLimeSurveysDocument, options);
      }
export type GetLimeSurveysMutationHookResult = ReturnType<typeof useGetLimeSurveysMutation>;
export type GetLimeSurveysMutationResult = Apollo.MutationResult<Types.GetLimeSurveysMutation>;
export type GetLimeSurveysMutationOptions = Apollo.BaseMutationOptions<Types.GetLimeSurveysMutation, Types.GetLimeSurveysMutationVariables>;
export const GetLimeSurveyUrlDocument = gql`
    mutation GetLimeSurveyUrl($input: GetLimeSurveyUrlInput) @api(name: site) {
  getLimeSurveyUrl(input: $input) {
    data {
      url
    }
  }
}
    `;
export type GetLimeSurveyUrlMutationFn = Apollo.MutationFunction<Types.GetLimeSurveyUrlMutation, Types.GetLimeSurveyUrlMutationVariables>;

/**
 * __useGetLimeSurveyUrlMutation__
 *
 * To run a mutation, you first call `useGetLimeSurveyUrlMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useGetLimeSurveyUrlMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [getLimeSurveyUrlMutation, { data, loading, error }] = useGetLimeSurveyUrlMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useGetLimeSurveyUrlMutation(baseOptions?: Apollo.MutationHookOptions<Types.GetLimeSurveyUrlMutation, Types.GetLimeSurveyUrlMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.GetLimeSurveyUrlMutation, Types.GetLimeSurveyUrlMutationVariables>(GetLimeSurveyUrlDocument, options);
      }
export type GetLimeSurveyUrlMutationHookResult = ReturnType<typeof useGetLimeSurveyUrlMutation>;
export type GetLimeSurveyUrlMutationResult = Apollo.MutationResult<Types.GetLimeSurveyUrlMutation>;
export type GetLimeSurveyUrlMutationOptions = Apollo.BaseMutationOptions<Types.GetLimeSurveyUrlMutation, Types.GetLimeSurveyUrlMutationVariables>;
export const GetLimeSurveyAnswersAsExcelDocument = gql`
    mutation GetLimeSurveyAnswersAsExcel($input: getLimeSurveyAnswersAsExcelInput) @api(name: site) {
  getLimeSurveyAnswersAsExcel(input: $input) {
    data {
      excelBase64
    }
  }
}
    `;
export type GetLimeSurveyAnswersAsExcelMutationFn = Apollo.MutationFunction<Types.GetLimeSurveyAnswersAsExcelMutation, Types.GetLimeSurveyAnswersAsExcelMutationVariables>;

/**
 * __useGetLimeSurveyAnswersAsExcelMutation__
 *
 * To run a mutation, you first call `useGetLimeSurveyAnswersAsExcelMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useGetLimeSurveyAnswersAsExcelMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [getLimeSurveyAnswersAsExcelMutation, { data, loading, error }] = useGetLimeSurveyAnswersAsExcelMutation({
 *   variables: {
 *      input: // value for 'input'
 *   },
 * });
 */
export function useGetLimeSurveyAnswersAsExcelMutation(baseOptions?: Apollo.MutationHookOptions<Types.GetLimeSurveyAnswersAsExcelMutation, Types.GetLimeSurveyAnswersAsExcelMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.GetLimeSurveyAnswersAsExcelMutation, Types.GetLimeSurveyAnswersAsExcelMutationVariables>(GetLimeSurveyAnswersAsExcelDocument, options);
      }
export type GetLimeSurveyAnswersAsExcelMutationHookResult = ReturnType<typeof useGetLimeSurveyAnswersAsExcelMutation>;
export type GetLimeSurveyAnswersAsExcelMutationResult = Apollo.MutationResult<Types.GetLimeSurveyAnswersAsExcelMutation>;
export type GetLimeSurveyAnswersAsExcelMutationOptions = Apollo.BaseMutationOptions<Types.GetLimeSurveyAnswersAsExcelMutation, Types.GetLimeSurveyAnswersAsExcelMutationVariables>;