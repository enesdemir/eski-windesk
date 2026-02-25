import * as Types from '../../types/notification.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const EmailTemplatesDocument = gql`
    query EmailTemplates($where: EmailTemplateMainWhere, $parentOfEmailTemplateWhere2: EmailTemplateWhere) @api(name: generalNotification) {
  emailTemplateMains(where: $where) {
    name
    parentOfEmailTemplate(where: $parentOfEmailTemplateWhere2) {
      name
      templateJson
      id
      key
    }
  }
}
    `;

/**
 * __useEmailTemplatesQuery__
 *
 * To run a query within a React component, call `useEmailTemplatesQuery` and pass it any options that fit your needs.
 * When your component renders, `useEmailTemplatesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useEmailTemplatesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfEmailTemplateWhere2: // value for 'parentOfEmailTemplateWhere2'
 *   },
 * });
 */
export function useEmailTemplatesQuery(baseOptions?: Apollo.QueryHookOptions<Types.EmailTemplatesQuery, Types.EmailTemplatesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.EmailTemplatesQuery, Types.EmailTemplatesQueryVariables>(EmailTemplatesDocument, options);
      }
export function useEmailTemplatesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.EmailTemplatesQuery, Types.EmailTemplatesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.EmailTemplatesQuery, Types.EmailTemplatesQueryVariables>(EmailTemplatesDocument, options);
        }
export type EmailTemplatesQueryHookResult = ReturnType<typeof useEmailTemplatesQuery>;
export type EmailTemplatesLazyQueryHookResult = ReturnType<typeof useEmailTemplatesLazyQuery>;
export type EmailTemplatesQueryResult = Apollo.QueryResult<Types.EmailTemplatesQuery, Types.EmailTemplatesQueryVariables>;