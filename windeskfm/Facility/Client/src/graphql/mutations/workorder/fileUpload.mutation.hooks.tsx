import * as Types from '../../types/workorder.types.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UploadFileDocument = gql`
    mutation UploadFile($fileUploadMetaInput: FileUploadMetaInput, $files: [Upload!]) @api(name: workspace) {
  uploadFile(fileUploadMetaInput: $fileUploadMetaInput, files: $files) {
    message
    status
  }
}
    `;
export type UploadFileMutationFn = Apollo.MutationFunction<Types.UploadFileMutation, Types.UploadFileMutationVariables>;

/**
 * __useUploadFileMutation__
 *
 * To run a mutation, you first call `useUploadFileMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUploadFileMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [uploadFileMutation, { data, loading, error }] = useUploadFileMutation({
 *   variables: {
 *      fileUploadMetaInput: // value for 'fileUploadMetaInput'
 *      files: // value for 'files'
 *   },
 * });
 */
export function useUploadFileMutation(baseOptions?: Apollo.MutationHookOptions<Types.UploadFileMutation, Types.UploadFileMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UploadFileMutation, Types.UploadFileMutationVariables>(UploadFileDocument, options);
      }
export type UploadFileMutationHookResult = ReturnType<typeof useUploadFileMutation>;
export type UploadFileMutationResult = Apollo.MutationResult<Types.UploadFileMutation>;
export type UploadFileMutationOptions = Apollo.BaseMutationOptions<Types.UploadFileMutation, Types.UploadFileMutationVariables>;