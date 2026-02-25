import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const UpdateAnnouncementsDocument = gql`
    mutation UpdateAnnouncements($where: AnnouncementWhere, $update: AnnouncementUpdateInput) @api(name: generalSite) {
  updateAnnouncements(where: $where, update: $update) {
    announcements {
      uid
      isDeleted
      createdAt
      updatedAt
      trId
      realm
      type
      title
      content
      link
      Document {
        name
        url
      }
      Site {
        uid
      }
    }
  }
}
    `;
export type UpdateAnnouncementsMutationFn = Apollo.MutationFunction<Types.UpdateAnnouncementsMutation, Types.UpdateAnnouncementsMutationVariables>;

/**
 * __useUpdateAnnouncementsMutation__
 *
 * To run a mutation, you first call `useUpdateAnnouncementsMutation` within a React component and pass it any options that fit your needs.
 * When your component renders, `useUpdateAnnouncementsMutation` returns a tuple that includes:
 * - A mutate function that you can call at any time to execute the mutation
 * - An object with fields that represent the current status of the mutation's execution
 *
 * @param baseOptions options that will be passed into the mutation, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options-2;
 *
 * @example
 * const [updateAnnouncementsMutation, { data, loading, error }] = useUpdateAnnouncementsMutation({
 *   variables: {
 *      where: // value for 'where'
 *      update: // value for 'update'
 *   },
 * });
 */
export function useUpdateAnnouncementsMutation(baseOptions?: Apollo.MutationHookOptions<Types.UpdateAnnouncementsMutation, Types.UpdateAnnouncementsMutationVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useMutation<Types.UpdateAnnouncementsMutation, Types.UpdateAnnouncementsMutationVariables>(UpdateAnnouncementsDocument, options);
      }
export type UpdateAnnouncementsMutationHookResult = ReturnType<typeof useUpdateAnnouncementsMutation>;
export type UpdateAnnouncementsMutationResult = Apollo.MutationResult<Types.UpdateAnnouncementsMutation>;
export type UpdateAnnouncementsMutationOptions = Apollo.BaseMutationOptions<Types.UpdateAnnouncementsMutation, Types.UpdateAnnouncementsMutationVariables>;