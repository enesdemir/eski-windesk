import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const FormMainsDocument = gql`
    query FormMains($where: FormMainWhere, $formTypeMainWhere2: FormTypeMainWhere, $formTypesWhere2: FormTypeWhere) @api(name: generalWorkspace) {
  formMains(where: $where) {
    name
    formTypeMain(where: $formTypeMainWhere2) {
      formTypes(where: $formTypesWhere2) {
        name
        id
        elements
      }
    }
  }
}
    `;

/**
 * __useFormMainsQuery__
 *
 * To run a query within a React component, call `useFormMainsQuery` and pass it any options that fit your needs.
 * When your component renders, `useFormMainsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFormMainsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      formTypeMainWhere2: // value for 'formTypeMainWhere2'
 *      formTypesWhere2: // value for 'formTypesWhere2'
 *   },
 * });
 */
export function useFormMainsQuery(baseOptions?: Apollo.QueryHookOptions<Types.FormMainsQuery, Types.FormMainsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.FormMainsQuery, Types.FormMainsQueryVariables>(FormMainsDocument, options);
      }
export function useFormMainsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.FormMainsQuery, Types.FormMainsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.FormMainsQuery, Types.FormMainsQueryVariables>(FormMainsDocument, options);
        }
export type FormMainsQueryHookResult = ReturnType<typeof useFormMainsQuery>;
export type FormMainsLazyQueryHookResult = ReturnType<typeof useFormMainsLazyQuery>;
export type FormMainsQueryResult = Apollo.QueryResult<Types.FormMainsQuery, Types.FormMainsQueryVariables>;
export const FormTypesDocument = gql`
    query FormTypes($where: FormTypeWhere, $formsWhere2: FormWhere, $formRevisionsWhere2: FormRevisionWhere, $options: FormRevisionOptions) @api(name: generalWorkspace) {
  formTypes(where: $where) {
    forms(where: $formsWhere2) {
      formRevisions(where: $formRevisionsWhere2, options: $options) {
        revisionNumber
        formJson
      }
      name
      id
    }
  }
}
    `;

/**
 * __useFormTypesQuery__
 *
 * To run a query within a React component, call `useFormTypesQuery` and pass it any options that fit your needs.
 * When your component renders, `useFormTypesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFormTypesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      formsWhere2: // value for 'formsWhere2'
 *      formRevisionsWhere2: // value for 'formRevisionsWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useFormTypesQuery(baseOptions?: Apollo.QueryHookOptions<Types.FormTypesQuery, Types.FormTypesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.FormTypesQuery, Types.FormTypesQueryVariables>(FormTypesDocument, options);
      }
export function useFormTypesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.FormTypesQuery, Types.FormTypesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.FormTypesQuery, Types.FormTypesQueryVariables>(FormTypesDocument, options);
        }
export type FormTypesQueryHookResult = ReturnType<typeof useFormTypesQuery>;
export type FormTypesLazyQueryHookResult = ReturnType<typeof useFormTypesLazyQuery>;
export type FormTypesQueryResult = Apollo.QueryResult<Types.FormTypesQuery, Types.FormTypesQueryVariables>;
export const FormsDocument = gql`
    query Forms($where: FormWhere, $options: FormRevisionOptions) @api(name: generalWorkspace) {
  forms(where: $where) {
    id
    name
    formRevisions(options: $options) {
      formJson
    }
  }
}
    `;

/**
 * __useFormsQuery__
 *
 * To run a query within a React component, call `useFormsQuery` and pass it any options that fit your needs.
 * When your component renders, `useFormsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useFormsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useFormsQuery(baseOptions?: Apollo.QueryHookOptions<Types.FormsQuery, Types.FormsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.FormsQuery, Types.FormsQueryVariables>(FormsDocument, options);
      }
export function useFormsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.FormsQuery, Types.FormsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.FormsQuery, Types.FormsQueryVariables>(FormsDocument, options);
        }
export type FormsQueryHookResult = ReturnType<typeof useFormsQuery>;
export type FormsLazyQueryHookResult = ReturnType<typeof useFormsLazyQuery>;
export type FormsQueryResult = Apollo.QueryResult<Types.FormsQuery, Types.FormsQueryVariables>;