import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SupportsDocument = gql`
    query Supports($where: SupportWhere, $checkListValueWhere2: CheckListValueWhere, $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere, $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere, $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere, $checkListValueWhere3: CheckListValueWhere, $checkListValueWhere4: CheckListValueWhere, $checkListValueWhere5: CheckListValueWhere) @api(name: generalWorkspace) {
  supports(where: $where) {
    id
    SupportPlan {
      Components {
        willBeAppliedToComponentsConnection(
          where: $willBeAppliedToComponentsConnectionWhere2
        ) {
          edges {
            node {
              CheckListValue(where: $checkListValueWhere3) {
                createdAt
                Technician {
                  id
                  referenceId
                }
              }
              id
              referenceId
            }
          }
        }
      }
      FacilityStructures {
        willBeAppliedToFacilityStructuresConnection(
          where: $willBeAppliedToFacilityStructuresConnectionWhere2
        ) {
          edges {
            node {
              CheckListValue(where: $checkListValueWhere4) {
                createdAt
                Technician {
                  id
                  referenceId
                }
              }
              id
              referenceId
            }
          }
        }
      }
      Systems {
        willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
          edges {
            node {
              CheckListValue(where: $checkListValueWhere5) {
                createdAt
                Technician {
                  id
                  referenceId
                }
              }
              id
              referenceId
            }
          }
        }
      }
    }
    SubSchedule {
      parentSchedule {
        CheckList {
          name
          id
          hasRegulations {
            name
            id
            description
          }
          includesOfCheckItems {
            id
            name
            inputType
            labels
            photoRequired
            description
            isRequired
            documentRequired
            sortUUID
          }
          checkItemOrder
        }
      }
    }
  }
}
    `;

/**
 * __useSupportsQuery__
 *
 * To run a query within a React component, call `useSupportsQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      checkListValueWhere2: // value for 'checkListValueWhere2'
 *      willBeAppliedToComponentsConnectionWhere2: // value for 'willBeAppliedToComponentsConnectionWhere2'
 *      willBeAppliedToFacilityStructuresConnectionWhere2: // value for 'willBeAppliedToFacilityStructuresConnectionWhere2'
 *      willBeAppliedToSystemConnectionWhere2: // value for 'willBeAppliedToSystemConnectionWhere2'
 *      checkListValueWhere3: // value for 'checkListValueWhere3'
 *      checkListValueWhere4: // value for 'checkListValueWhere4'
 *      checkListValueWhere5: // value for 'checkListValueWhere5'
 *   },
 * });
 */
export function useSupportsQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportsQuery, Types.SupportsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportsQuery, Types.SupportsQueryVariables>(SupportsDocument, options);
      }
export function useSupportsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportsQuery, Types.SupportsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportsQuery, Types.SupportsQueryVariables>(SupportsDocument, options);
        }
export type SupportsQueryHookResult = ReturnType<typeof useSupportsQuery>;
export type SupportsLazyQueryHookResult = ReturnType<typeof useSupportsLazyQuery>;
export type SupportsQueryResult = Apollo.QueryResult<Types.SupportsQuery, Types.SupportsQueryVariables>;
export const CheckListValueSupportDocument = gql`
    query CheckListValueSupport($where: SupportWhere, $statusConnectionWhere2: CheckListValueStatusConnectionWhere, $effortOfUsersConnectionWhere2: EffortEffortOfUsersConnectionWhere) @api(name: generalWorkspace) {
  supports(where: $where) {
    CheckListValue {
      id
      Component {
        id
      }
      FacilityStructure {
        id
      }
      System {
        id
      }
      StatusConnection(where: $statusConnectionWhere2) {
        edges {
          node {
            code
          }
        }
      }
      Effort {
        description
        effortDuration
        startDate
        endDate
        effortType
        effortOfUsersConnection(where: $effortOfUsersConnectionWhere2) {
          edges {
            node {
              id
              referenceId
            }
          }
        }
      }
      Document {
        url
        name
      }
      Image {
        name
        url
      }
    }
  }
}
    `;

/**
 * __useCheckListValueSupportQuery__
 *
 * To run a query within a React component, call `useCheckListValueSupportQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListValueSupportQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListValueSupportQuery({
 *   variables: {
 *      where: // value for 'where'
 *      statusConnectionWhere2: // value for 'statusConnectionWhere2'
 *      effortOfUsersConnectionWhere2: // value for 'effortOfUsersConnectionWhere2'
 *   },
 * });
 */
export function useCheckListValueSupportQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListValueSupportQuery, Types.CheckListValueSupportQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListValueSupportQuery, Types.CheckListValueSupportQueryVariables>(CheckListValueSupportDocument, options);
      }
export function useCheckListValueSupportLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListValueSupportQuery, Types.CheckListValueSupportQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListValueSupportQuery, Types.CheckListValueSupportQueryVariables>(CheckListValueSupportDocument, options);
        }
export type CheckListValueSupportQueryHookResult = ReturnType<typeof useCheckListValueSupportQuery>;
export type CheckListValueSupportLazyQueryHookResult = ReturnType<typeof useCheckListValueSupportLazyQuery>;
export type CheckListValueSupportQueryResult = Apollo.QueryResult<Types.CheckListValueSupportQuery, Types.CheckListValueSupportQueryVariables>;
export const CheckListValuesSupportDocument = gql`
    query CheckListValuesSupport($where: CheckListValueWhere) @api(name: generalWorkspace) {
  checkListValues(where: $where) {
    id
  }
}
    `;

/**
 * __useCheckListValuesSupportQuery__
 *
 * To run a query within a React component, call `useCheckListValuesSupportQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListValuesSupportQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListValuesSupportQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useCheckListValuesSupportQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListValuesSupportQuery, Types.CheckListValuesSupportQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListValuesSupportQuery, Types.CheckListValuesSupportQueryVariables>(CheckListValuesSupportDocument, options);
      }
export function useCheckListValuesSupportLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListValuesSupportQuery, Types.CheckListValuesSupportQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListValuesSupportQuery, Types.CheckListValuesSupportQueryVariables>(CheckListValuesSupportDocument, options);
        }
export type CheckListValuesSupportQueryHookResult = ReturnType<typeof useCheckListValuesSupportQuery>;
export type CheckListValuesSupportLazyQueryHookResult = ReturnType<typeof useCheckListValuesSupportLazyQuery>;
export type CheckListValuesSupportQueryResult = Apollo.QueryResult<Types.CheckListValuesSupportQuery, Types.CheckListValuesSupportQueryVariables>;
export const CheckListValuesInputValuesSupportDocument = gql`
    query CheckListValuesInputValuesSupport($where: CheckListValueWhere, $documentWhere2: DocumentWhere, $imageWhere2: ImageWhere, $imageConnectionWhere2: CheckItemValueImageConnectionWhere, $documentConnectionWhere2: CheckItemValueDocumentConnectionWhere, $checkItemConnectionWhere2: CheckItemValueCheckItemConnectionWhere) @api(name: generalWorkspace) {
  checkListValues(where: $where) {
    id
    Image {
      url
      name
    }
    Document {
      url
      name
    }
    CheckItemValue {
      inputValueParsed
      ImageConnection(where: $imageConnectionWhere2) {
        edges {
          node {
            id
            key
            url
          }
        }
      }
      DocumentConnection(where: $documentConnectionWhere2) {
        edges {
          node {
            id
            key
            url
          }
        }
      }
      CheckItemConnection(where: $checkItemConnectionWhere2) {
        edges {
          node {
            id
          }
        }
      }
    }
  }
}
    `;

/**
 * __useCheckListValuesInputValuesSupportQuery__
 *
 * To run a query within a React component, call `useCheckListValuesInputValuesSupportQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListValuesInputValuesSupportQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListValuesInputValuesSupportQuery({
 *   variables: {
 *      where: // value for 'where'
 *      documentWhere2: // value for 'documentWhere2'
 *      imageWhere2: // value for 'imageWhere2'
 *      imageConnectionWhere2: // value for 'imageConnectionWhere2'
 *      documentConnectionWhere2: // value for 'documentConnectionWhere2'
 *      checkItemConnectionWhere2: // value for 'checkItemConnectionWhere2'
 *   },
 * });
 */
export function useCheckListValuesInputValuesSupportQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListValuesInputValuesSupportQuery, Types.CheckListValuesInputValuesSupportQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListValuesInputValuesSupportQuery, Types.CheckListValuesInputValuesSupportQueryVariables>(CheckListValuesInputValuesSupportDocument, options);
      }
export function useCheckListValuesInputValuesSupportLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListValuesInputValuesSupportQuery, Types.CheckListValuesInputValuesSupportQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListValuesInputValuesSupportQuery, Types.CheckListValuesInputValuesSupportQueryVariables>(CheckListValuesInputValuesSupportDocument, options);
        }
export type CheckListValuesInputValuesSupportQueryHookResult = ReturnType<typeof useCheckListValuesInputValuesSupportQuery>;
export type CheckListValuesInputValuesSupportLazyQueryHookResult = ReturnType<typeof useCheckListValuesInputValuesSupportLazyQuery>;
export type CheckListValuesInputValuesSupportQueryResult = Apollo.QueryResult<Types.CheckListValuesInputValuesSupportQuery, Types.CheckListValuesInputValuesSupportQueryVariables>;
export const UsedResourcesDocument = gql`
    query UsedResources($where: WorkSpaceMainWhere, $parentOfWorkSpacesConnectionWhere2: WorkSpaceMainParentOfWorkSpacesConnectionWhere, $tasksConnectionWhere2: WorkSpaceTasksConnectionWhere, $checklistsConnectionWhere2: TaskGeneralChecklistsConnectionWhere, $usedResourcesConnectionWhere2: CheckListValueUsedResourcesConnectionWhere) @api(name: generalWorkspace) {
  workSpaceMains(where: $where) {
    parentOfWorkSpacesConnection(where: $parentOfWorkSpacesConnectionWhere2) {
      edges {
        node {
          tasksConnection(where: $tasksConnectionWhere2) {
            edges {
              node {
                name
                checklistsConnection(where: $checklistsConnectionWhere2) {
                  edges {
                    node {
                      UsedResourcesConnection(where: $usedResourcesConnectionWhere2) {
                        edges {
                          amount
                          node {
                            referenceId
                            name
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
}
    `;

/**
 * __useUsedResourcesQuery__
 *
 * To run a query within a React component, call `useUsedResourcesQuery` and pass it any options that fit your needs.
 * When your component renders, `useUsedResourcesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUsedResourcesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfWorkSpacesConnectionWhere2: // value for 'parentOfWorkSpacesConnectionWhere2'
 *      tasksConnectionWhere2: // value for 'tasksConnectionWhere2'
 *      checklistsConnectionWhere2: // value for 'checklistsConnectionWhere2'
 *      usedResourcesConnectionWhere2: // value for 'usedResourcesConnectionWhere2'
 *   },
 * });
 */
export function useUsedResourcesQuery(baseOptions?: Apollo.QueryHookOptions<Types.UsedResourcesQuery, Types.UsedResourcesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UsedResourcesQuery, Types.UsedResourcesQueryVariables>(UsedResourcesDocument, options);
      }
export function useUsedResourcesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UsedResourcesQuery, Types.UsedResourcesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UsedResourcesQuery, Types.UsedResourcesQueryVariables>(UsedResourcesDocument, options);
        }
export type UsedResourcesQueryHookResult = ReturnType<typeof useUsedResourcesQuery>;
export type UsedResourcesLazyQueryHookResult = ReturnType<typeof useUsedResourcesLazyQuery>;
export type UsedResourcesQueryResult = Apollo.QueryResult<Types.UsedResourcesQuery, Types.UsedResourcesQueryVariables>;
export const CheckListValueResourceRequestDocument = gql`
    query CheckListValueResourceRequest($where: CheckListValueWhere, $supportsWhere2: SupportWhere) @api(name: generalWorkspace) {
  supports(where: $supportsWhere2) {
    CheckListValue(where: $where) {
      RequestedMaterial {
        name
        requestedResourcesOfConnection {
          edges {
            amount
            node {
              name
            }
          }
        }
      }
    }
  }
}
    `;

/**
 * __useCheckListValueResourceRequestQuery__
 *
 * To run a query within a React component, call `useCheckListValueResourceRequestQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListValueResourceRequestQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListValueResourceRequestQuery({
 *   variables: {
 *      where: // value for 'where'
 *      supportsWhere2: // value for 'supportsWhere2'
 *   },
 * });
 */
export function useCheckListValueResourceRequestQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListValueResourceRequestQuery, Types.CheckListValueResourceRequestQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListValueResourceRequestQuery, Types.CheckListValueResourceRequestQueryVariables>(CheckListValueResourceRequestDocument, options);
      }
export function useCheckListValueResourceRequestLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListValueResourceRequestQuery, Types.CheckListValueResourceRequestQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListValueResourceRequestQuery, Types.CheckListValueResourceRequestQueryVariables>(CheckListValueResourceRequestDocument, options);
        }
export type CheckListValueResourceRequestQueryHookResult = ReturnType<typeof useCheckListValueResourceRequestQuery>;
export type CheckListValueResourceRequestLazyQueryHookResult = ReturnType<typeof useCheckListValueResourceRequestLazyQuery>;
export type CheckListValueResourceRequestQueryResult = Apollo.QueryResult<Types.CheckListValueResourceRequestQuery, Types.CheckListValueResourceRequestQueryVariables>;