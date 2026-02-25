import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MaintenancesDocument = gql`
    query Maintenances($where: MaintenanceWhere, $maintenanceTypeWhere2: MaintenanceTypeWhere, $prioritiyWhere2: PriorityWhere, $responsibleUserConnectionWhere2: MaintenanceMainResponsibleUserConnectionWhere, $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere, $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere, $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere) @api(name: generalWorkspace) {
  maintenances(where: $where) {
    WorkSpaceMaintenanceMain {
      previewScheduler {
        planStartDate
        planEndDate
      }
      maintenanceMains {
        name
        description
        labels
        id
        createdbyUsers {
          id
          referenceId
        }
        responsibleUserConnection(where: $responsibleUserConnectionWhere2) {
          edges {
            node {
              id
              referenceId
            }
          }
        }
        MaintenanceType(where: $maintenanceTypeWhere2) {
          language
          name
        }
        prioritiy(where: $prioritiyWhere2) {
          name
          language
        }
        Components {
          willBeAppliedToComponentsConnection(
            where: $willBeAppliedToComponentsConnectionWhere2
          ) {
            edges {
              node {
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
                id
                referenceId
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
 * __useMaintenancesQuery__
 *
 * To run a query within a React component, call `useMaintenancesQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenancesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenancesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      maintenanceTypeWhere2: // value for 'maintenanceTypeWhere2'
 *      prioritiyWhere2: // value for 'prioritiyWhere2'
 *      responsibleUserConnectionWhere2: // value for 'responsibleUserConnectionWhere2'
 *      willBeAppliedToComponentsConnectionWhere2: // value for 'willBeAppliedToComponentsConnectionWhere2'
 *      willBeAppliedToFacilityStructuresConnectionWhere2: // value for 'willBeAppliedToFacilityStructuresConnectionWhere2'
 *      willBeAppliedToSystemConnectionWhere2: // value for 'willBeAppliedToSystemConnectionWhere2'
 *   },
 * });
 */
export function useMaintenancesQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaintenancesQuery, Types.MaintenancesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenancesQuery, Types.MaintenancesQueryVariables>(MaintenancesDocument, options);
      }
export function useMaintenancesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenancesQuery, Types.MaintenancesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenancesQuery, Types.MaintenancesQueryVariables>(MaintenancesDocument, options);
        }
export type MaintenancesQueryHookResult = ReturnType<typeof useMaintenancesQuery>;
export type MaintenancesLazyQueryHookResult = ReturnType<typeof useMaintenancesLazyQuery>;
export type MaintenancesQueryResult = Apollo.QueryResult<Types.MaintenancesQuery, Types.MaintenancesQueryVariables>;
export const MaintenancesTaskDocument = gql`
    query MaintenancesTask($where: MaintenanceWhere, $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere, $checkListValueWhere3: CheckListValueWhere, $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere, $checkListValueWhere4: CheckListValueWhere, $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere, $checkListValueWhere2: CheckListValueWhere) @api(name: generalWorkspace) {
  maintenances(where: $where) {
    id
    MaintenancePlan {
      Components {
        willBeAppliedToComponentsConnection(
          where: $willBeAppliedToComponentsConnectionWhere2
        ) {
          edges {
            node {
              id
              referenceId
              CheckListValue(where: $checkListValueWhere3) {
                createdAt
                Technician {
                  id
                  referenceId
                }
              }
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
              id
              referenceId
              CheckListValue(where: $checkListValueWhere4) {
                createdAt
                Technician {
                  id
                  referenceId
                }
              }
            }
          }
        }
      }
      Systems {
        willBeAppliedToSystem {
          CheckListValue {
            createdAt
            Technician {
              userOriginal
            }
          }
          SystemOriginal
          id
        }
        willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
          edges {
            node {
              id
              referenceId
              CheckListValue(where: $checkListValueWhere2) {
                createdAt
                Technician {
                  id
                  referenceId
                }
              }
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
 * __useMaintenancesTaskQuery__
 *
 * To run a query within a React component, call `useMaintenancesTaskQuery` and pass it any options that fit your needs.
 * When your component renders, `useMaintenancesTaskQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMaintenancesTaskQuery({
 *   variables: {
 *      where: // value for 'where'
 *      willBeAppliedToComponentsConnectionWhere2: // value for 'willBeAppliedToComponentsConnectionWhere2'
 *      checkListValueWhere3: // value for 'checkListValueWhere3'
 *      willBeAppliedToFacilityStructuresConnectionWhere2: // value for 'willBeAppliedToFacilityStructuresConnectionWhere2'
 *      checkListValueWhere4: // value for 'checkListValueWhere4'
 *      willBeAppliedToSystemConnectionWhere2: // value for 'willBeAppliedToSystemConnectionWhere2'
 *      checkListValueWhere2: // value for 'checkListValueWhere2'
 *   },
 * });
 */
export function useMaintenancesTaskQuery(baseOptions?: Apollo.QueryHookOptions<Types.MaintenancesTaskQuery, Types.MaintenancesTaskQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MaintenancesTaskQuery, Types.MaintenancesTaskQueryVariables>(MaintenancesTaskDocument, options);
      }
export function useMaintenancesTaskLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MaintenancesTaskQuery, Types.MaintenancesTaskQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MaintenancesTaskQuery, Types.MaintenancesTaskQueryVariables>(MaintenancesTaskDocument, options);
        }
export type MaintenancesTaskQueryHookResult = ReturnType<typeof useMaintenancesTaskQuery>;
export type MaintenancesTaskLazyQueryHookResult = ReturnType<typeof useMaintenancesTaskLazyQuery>;
export type MaintenancesTaskQueryResult = Apollo.QueryResult<Types.MaintenancesTaskQuery, Types.MaintenancesTaskQueryVariables>;
export const CheckListValueDocument = gql`
    query CheckListValue($where: MaintenanceWhere, $statusConnectionWhere2: CheckListValueStatusConnectionWhere, $effortOfUsersConnectionWhere2: EffortEffortOfUsersConnectionWhere) @api(name: generalWorkspace) {
  maintenances(where: $where) {
    CheckListValue {
      id
      Component {
        id
        referenceId
      }
      FacilityStructure {
        id
        referenceId
      }
      System {
        id
        referenceId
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
        id
      }
      Image {
        name
        url
        id
      }
    }
  }
}
    `;

/**
 * __useCheckListValueQuery__
 *
 * To run a query within a React component, call `useCheckListValueQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListValueQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListValueQuery({
 *   variables: {
 *      where: // value for 'where'
 *      statusConnectionWhere2: // value for 'statusConnectionWhere2'
 *      effortOfUsersConnectionWhere2: // value for 'effortOfUsersConnectionWhere2'
 *   },
 * });
 */
export function useCheckListValueQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListValueQuery, Types.CheckListValueQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListValueQuery, Types.CheckListValueQueryVariables>(CheckListValueDocument, options);
      }
export function useCheckListValueLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListValueQuery, Types.CheckListValueQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListValueQuery, Types.CheckListValueQueryVariables>(CheckListValueDocument, options);
        }
export type CheckListValueQueryHookResult = ReturnType<typeof useCheckListValueQuery>;
export type CheckListValueLazyQueryHookResult = ReturnType<typeof useCheckListValueLazyQuery>;
export type CheckListValueQueryResult = Apollo.QueryResult<Types.CheckListValueQuery, Types.CheckListValueQueryVariables>;
export const CheckListValuesDocument = gql`
    query CheckListValues($where: CheckListValueWhere) @api(name: generalWorkspace) {
  checkListValues(where: $where) {
    id
  }
}
    `;

/**
 * __useCheckListValuesQuery__
 *
 * To run a query within a React component, call `useCheckListValuesQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListValuesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListValuesQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useCheckListValuesQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListValuesQuery, Types.CheckListValuesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListValuesQuery, Types.CheckListValuesQueryVariables>(CheckListValuesDocument, options);
      }
export function useCheckListValuesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListValuesQuery, Types.CheckListValuesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListValuesQuery, Types.CheckListValuesQueryVariables>(CheckListValuesDocument, options);
        }
export type CheckListValuesQueryHookResult = ReturnType<typeof useCheckListValuesQuery>;
export type CheckListValuesLazyQueryHookResult = ReturnType<typeof useCheckListValuesLazyQuery>;
export type CheckListValuesQueryResult = Apollo.QueryResult<Types.CheckListValuesQuery, Types.CheckListValuesQueryVariables>;
export const CheckListValuesInputValuesDocument = gql`
    query CheckListValuesInputValues($where: CheckListValueWhere, $documentWhere2: DocumentWhere, $imageWhere2: ImageWhere, $imageConnectionWhere2: CheckItemValueImageConnectionWhere, $documentConnectionWhere2: CheckItemValueDocumentConnectionWhere, $checkItemConnectionWhere2: CheckItemValueCheckItemConnectionWhere) @api(name: generalWorkspace) {
  checkListValues(where: $where) {
    id
    Image(where: $imageWhere2) {
      url
      name
      id
    }
    Document(where: $documentWhere2) {
      url
      name
      id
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
            url
            key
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
 * __useCheckListValuesInputValuesQuery__
 *
 * To run a query within a React component, call `useCheckListValuesInputValuesQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListValuesInputValuesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListValuesInputValuesQuery({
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
export function useCheckListValuesInputValuesQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListValuesInputValuesQuery, Types.CheckListValuesInputValuesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListValuesInputValuesQuery, Types.CheckListValuesInputValuesQueryVariables>(CheckListValuesInputValuesDocument, options);
      }
export function useCheckListValuesInputValuesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListValuesInputValuesQuery, Types.CheckListValuesInputValuesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListValuesInputValuesQuery, Types.CheckListValuesInputValuesQueryVariables>(CheckListValuesInputValuesDocument, options);
        }
export type CheckListValuesInputValuesQueryHookResult = ReturnType<typeof useCheckListValuesInputValuesQuery>;
export type CheckListValuesInputValuesLazyQueryHookResult = ReturnType<typeof useCheckListValuesInputValuesLazyQuery>;
export type CheckListValuesInputValuesQueryResult = Apollo.QueryResult<Types.CheckListValuesInputValuesQuery, Types.CheckListValuesInputValuesQueryVariables>;
export const CheckListValuesGetCheckListCredDocument = gql`
    query CheckListValuesGetCheckListCred($where: CheckListValueWhere) @api(name: generalWorkspace) {
  checkListValues(where: $where) {
    id
    labels
    key
  }
}
    `;

/**
 * __useCheckListValuesGetCheckListCredQuery__
 *
 * To run a query within a React component, call `useCheckListValuesGetCheckListCredQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListValuesGetCheckListCredQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListValuesGetCheckListCredQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useCheckListValuesGetCheckListCredQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListValuesGetCheckListCredQuery, Types.CheckListValuesGetCheckListCredQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListValuesGetCheckListCredQuery, Types.CheckListValuesGetCheckListCredQueryVariables>(CheckListValuesGetCheckListCredDocument, options);
      }
export function useCheckListValuesGetCheckListCredLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListValuesGetCheckListCredQuery, Types.CheckListValuesGetCheckListCredQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListValuesGetCheckListCredQuery, Types.CheckListValuesGetCheckListCredQueryVariables>(CheckListValuesGetCheckListCredDocument, options);
        }
export type CheckListValuesGetCheckListCredQueryHookResult = ReturnType<typeof useCheckListValuesGetCheckListCredQuery>;
export type CheckListValuesGetCheckListCredLazyQueryHookResult = ReturnType<typeof useCheckListValuesGetCheckListCredLazyQuery>;
export type CheckListValuesGetCheckListCredQueryResult = Apollo.QueryResult<Types.CheckListValuesGetCheckListCredQuery, Types.CheckListValuesGetCheckListCredQueryVariables>;
export const CheckItemValueDocument = gql`
    query CheckItemValue($where: CheckItemValueWhere, $documentWhere2: DocumentWhere, $imageWhere2: ImageWhere) @api(name: generalWorkspace) {
  checkItemValues(where: $where) {
    id
    Image(where: $imageWhere2) {
      url
      name
      id
    }
    Document(where: $documentWhere2) {
      url
      name
      id
    }
  }
}
    `;

/**
 * __useCheckItemValueQuery__
 *
 * To run a query within a React component, call `useCheckItemValueQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckItemValueQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckItemValueQuery({
 *   variables: {
 *      where: // value for 'where'
 *      documentWhere2: // value for 'documentWhere2'
 *      imageWhere2: // value for 'imageWhere2'
 *   },
 * });
 */
export function useCheckItemValueQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckItemValueQuery, Types.CheckItemValueQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckItemValueQuery, Types.CheckItemValueQueryVariables>(CheckItemValueDocument, options);
      }
export function useCheckItemValueLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckItemValueQuery, Types.CheckItemValueQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckItemValueQuery, Types.CheckItemValueQueryVariables>(CheckItemValueDocument, options);
        }
export type CheckItemValueQueryHookResult = ReturnType<typeof useCheckItemValueQuery>;
export type CheckItemValueLazyQueryHookResult = ReturnType<typeof useCheckItemValueLazyQuery>;
export type CheckItemValueQueryResult = Apollo.QueryResult<Types.CheckItemValueQuery, Types.CheckItemValueQueryVariables>;
export const UsedSpareConnectionDocument = gql`
    query UsedSpareConnection($where: CheckListValueWhere) @api(name: generalWorkspace) {
  maintenances {
    CheckListValue(where: $where) {
      UsedSpareConnection {
        edges {
          amount
          node {
            name
          }
          id
        }
      }
      id
    }
  }
}
    `;

/**
 * __useUsedSpareConnectionQuery__
 *
 * To run a query within a React component, call `useUsedSpareConnectionQuery` and pass it any options that fit your needs.
 * When your component renders, `useUsedSpareConnectionQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useUsedSpareConnectionQuery({
 *   variables: {
 *      where: // value for 'where'
 *   },
 * });
 */
export function useUsedSpareConnectionQuery(baseOptions?: Apollo.QueryHookOptions<Types.UsedSpareConnectionQuery, Types.UsedSpareConnectionQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.UsedSpareConnectionQuery, Types.UsedSpareConnectionQueryVariables>(UsedSpareConnectionDocument, options);
      }
export function useUsedSpareConnectionLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.UsedSpareConnectionQuery, Types.UsedSpareConnectionQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.UsedSpareConnectionQuery, Types.UsedSpareConnectionQueryVariables>(UsedSpareConnectionDocument, options);
        }
export type UsedSpareConnectionQueryHookResult = ReturnType<typeof useUsedSpareConnectionQuery>;
export type UsedSpareConnectionLazyQueryHookResult = ReturnType<typeof useUsedSpareConnectionLazyQuery>;
export type UsedSpareConnectionQueryResult = Apollo.QueryResult<Types.UsedSpareConnectionQuery, Types.UsedSpareConnectionQueryVariables>;
export const CheckListValueMaterialRequestDocument = gql`
    query CheckListValueMaterialRequest($where: CheckListValueWhere, $maintenancesWhere2: MaintenanceWhere) @api(name: generalWorkspace) {
  maintenances(where: $maintenancesWhere2) {
    CheckListValue(where: $where) {
      RequestedMaterial {
        name
        requestedspareofSparesConnection {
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
 * __useCheckListValueMaterialRequestQuery__
 *
 * To run a query within a React component, call `useCheckListValueMaterialRequestQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListValueMaterialRequestQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListValueMaterialRequestQuery({
 *   variables: {
 *      where: // value for 'where'
 *      maintenancesWhere2: // value for 'maintenancesWhere2'
 *   },
 * });
 */
export function useCheckListValueMaterialRequestQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListValueMaterialRequestQuery, Types.CheckListValueMaterialRequestQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListValueMaterialRequestQuery, Types.CheckListValueMaterialRequestQueryVariables>(CheckListValueMaterialRequestDocument, options);
      }
export function useCheckListValueMaterialRequestLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListValueMaterialRequestQuery, Types.CheckListValueMaterialRequestQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListValueMaterialRequestQuery, Types.CheckListValueMaterialRequestQueryVariables>(CheckListValueMaterialRequestDocument, options);
        }
export type CheckListValueMaterialRequestQueryHookResult = ReturnType<typeof useCheckListValueMaterialRequestQuery>;
export type CheckListValueMaterialRequestLazyQueryHookResult = ReturnType<typeof useCheckListValueMaterialRequestLazyQuery>;
export type CheckListValueMaterialRequestQueryResult = Apollo.QueryResult<Types.CheckListValueMaterialRequestQuery, Types.CheckListValueMaterialRequestQueryVariables>;
export const CheckListValueCompletionTimeDocument = gql`
    query CheckListValueCompletionTime($checkListValueWhere2: CheckListValueWhere, $statusConnectionWhere2: CheckListValueStatusConnectionWhere, $where: MaintenanceWhere) @api(name: generalWorkspace) {
  maintenances(where: $where) {
    CheckListValue(where: $checkListValueWhere2) {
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
      completionTime
    }
  }
}
    `;

/**
 * __useCheckListValueCompletionTimeQuery__
 *
 * To run a query within a React component, call `useCheckListValueCompletionTimeQuery` and pass it any options that fit your needs.
 * When your component renders, `useCheckListValueCompletionTimeQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useCheckListValueCompletionTimeQuery({
 *   variables: {
 *      checkListValueWhere2: // value for 'checkListValueWhere2'
 *      statusConnectionWhere2: // value for 'statusConnectionWhere2'
 *      where: // value for 'where'
 *   },
 * });
 */
export function useCheckListValueCompletionTimeQuery(baseOptions?: Apollo.QueryHookOptions<Types.CheckListValueCompletionTimeQuery, Types.CheckListValueCompletionTimeQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.CheckListValueCompletionTimeQuery, Types.CheckListValueCompletionTimeQueryVariables>(CheckListValueCompletionTimeDocument, options);
      }
export function useCheckListValueCompletionTimeLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.CheckListValueCompletionTimeQuery, Types.CheckListValueCompletionTimeQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.CheckListValueCompletionTimeQuery, Types.CheckListValueCompletionTimeQueryVariables>(CheckListValueCompletionTimeDocument, options);
        }
export type CheckListValueCompletionTimeQueryHookResult = ReturnType<typeof useCheckListValueCompletionTimeQuery>;
export type CheckListValueCompletionTimeLazyQueryHookResult = ReturnType<typeof useCheckListValueCompletionTimeLazyQuery>;
export type CheckListValueCompletionTimeQueryResult = Apollo.QueryResult<Types.CheckListValueCompletionTimeQuery, Types.CheckListValueCompletionTimeQueryVariables>;