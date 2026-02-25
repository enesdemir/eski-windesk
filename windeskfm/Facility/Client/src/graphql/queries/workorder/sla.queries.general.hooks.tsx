import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const ParentOfSlasDocument = gql`
    query ParentOfSlas($where: SlaMainWhere, $options: SlaOptions, $parentOfSlasWhere2: SlaWhere, $parentOfSlasAggregateWhere2: SlaWhere, $blockStatesConnectionWhere2: SlaBlockStatesConnectionWhere, $slaTypeConnectionWhere2: SlaSlaTypeConnectionWhere, $serviceConnectionWhere2: SlaServiceConnectionWhere, $importanceLevelConnectionWhere2: SlaImportanceLevelConnectionWhere, $hysClassConnectionWhere2: SlaHysClassConnectionWhere, $hdsClassConnectionWhere2: SlaHdsClassConnectionWhere, $heClassConnectionWhere2: SlaHeClassConnectionWhere, $areaClassConnectionWhere2: SlaAreaClassConnectionWhere, $keClassConnectionWhere2: SlaKeClassConnectionWhere, $kysClassConnectionWhere2: SlaKysClassConnectionWhere, $kdsClassConnectionWhere2: SlaKdsClassConnectionWhere, $penaltyEquationConnectionWhere2: SlaPenaltyEquationConnectionWhere) @api(name: generalWorkspace) {
  slaMains(where: $where) {
    parentOfSlas(options: $options, where: $parentOfSlasWhere2) {
      id
      name
      isActive
      parentOfWorkFlow {
        id
        name
        workFlowsParentOf {
          workSpacesParentOf {
            name
          }
        }
      }
      parentOfWorkFlow {
        workFlowsParentOf {
          workSpacesParentOf {
            id
          }
        }
      }
      blockStatesConnection(where: $blockStatesConnectionWhere2) {
        edges {
          node {
            id
            name
          }
        }
      }
      categoryProtocolCode
      performanceParameter
      performanceParameterDescription
      performanceParameterTitle
      slaTypeConnection(where: $slaTypeConnectionWhere2) {
        edges {
          node {
            id
            name
            key
            code
          }
        }
      }
      serviceConnection(where: $serviceConnectionWhere2) {
        edges {
          node {
            id
            name
            key
            code
          }
        }
      }
      importanceLevelConnection(where: $importanceLevelConnectionWhere2) {
        edges {
          node {
            id
            name
            key
            code
          }
        }
      }
      hysClassConnection(where: $hysClassConnectionWhere2) {
        edges {
          node {
            id
            name
            key
            code
          }
        }
      }
      hdsClassConnection(where: $hdsClassConnectionWhere2) {
        edges {
          node {
            id
            name
            key
            code
          }
        }
      }
      heClassConnection(where: $heClassConnectionWhere2) {
        edges {
          node {
            id
            name
            key
            code
          }
        }
      }
      areaClassConnection(where: $areaClassConnectionWhere2) {
        edges {
          node {
            id
            name
            key
            code
          }
        }
      }
      keClassConnection(where: $keClassConnectionWhere2) {
        edges {
          node {
            id
            name
            key
            code
          }
        }
      }
      kysClassConnection(where: $kysClassConnectionWhere2) {
        edges {
          node {
            id
            name
            key
            code
          }
        }
      }
      kdsClassConnection(where: $kdsClassConnectionWhere2) {
        edges {
          node {
            id
            name
            key
            code
          }
        }
      }
      penaltyEquationConnection(where: $penaltyEquationConnectionWhere2) {
        edges {
          node {
            id
            name
            formulaType
          }
        }
      }
    }
    parentOfSlasAggregate(where: $parentOfSlasAggregateWhere2) {
      count
    }
  }
}
    `;

/**
 * __useParentOfSlasQuery__
 *
 * To run a query within a React component, call `useParentOfSlasQuery` and pass it any options that fit your needs.
 * When your component renders, `useParentOfSlasQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useParentOfSlasQuery({
 *   variables: {
 *      where: // value for 'where'
 *      options: // value for 'options'
 *      parentOfSlasWhere2: // value for 'parentOfSlasWhere2'
 *      parentOfSlasAggregateWhere2: // value for 'parentOfSlasAggregateWhere2'
 *      blockStatesConnectionWhere2: // value for 'blockStatesConnectionWhere2'
 *      slaTypeConnectionWhere2: // value for 'slaTypeConnectionWhere2'
 *      serviceConnectionWhere2: // value for 'serviceConnectionWhere2'
 *      importanceLevelConnectionWhere2: // value for 'importanceLevelConnectionWhere2'
 *      hysClassConnectionWhere2: // value for 'hysClassConnectionWhere2'
 *      hdsClassConnectionWhere2: // value for 'hdsClassConnectionWhere2'
 *      heClassConnectionWhere2: // value for 'heClassConnectionWhere2'
 *      areaClassConnectionWhere2: // value for 'areaClassConnectionWhere2'
 *      keClassConnectionWhere2: // value for 'keClassConnectionWhere2'
 *      kysClassConnectionWhere2: // value for 'kysClassConnectionWhere2'
 *      kdsClassConnectionWhere2: // value for 'kdsClassConnectionWhere2'
 *      penaltyEquationConnectionWhere2: // value for 'penaltyEquationConnectionWhere2'
 *   },
 * });
 */
export function useParentOfSlasQuery(baseOptions?: Apollo.QueryHookOptions<Types.ParentOfSlasQuery, Types.ParentOfSlasQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.ParentOfSlasQuery, Types.ParentOfSlasQueryVariables>(ParentOfSlasDocument, options);
      }
export function useParentOfSlasLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.ParentOfSlasQuery, Types.ParentOfSlasQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.ParentOfSlasQuery, Types.ParentOfSlasQueryVariables>(ParentOfSlasDocument, options);
        }
export type ParentOfSlasQueryHookResult = ReturnType<typeof useParentOfSlasQuery>;
export type ParentOfSlasLazyQueryHookResult = ReturnType<typeof useParentOfSlasLazyQuery>;
export type ParentOfSlasQueryResult = Apollo.QueryResult<Types.ParentOfSlasQuery, Types.ParentOfSlasQueryVariables>;
export const SubSlasDocument = gql`
    query SubSlas($where: SlaWhere, $subSlaWhere2: SubSlaWhere, $subSlaAggregateWhere2: SubSlaWhere, $startStateConnectionWhere2: SubSlaStartStateConnectionWhere, $endStateConnectionWhere2: SubSlaEndStateConnectionWhere, $calendarOfSubSlaConnectionWhere2: SubSlaCalendarOfSubSlaConnectionWhere) @api(name: generalWorkspace) {
  slas(where: $where) {
    subSla(where: $subSlaWhere2) {
      name
      id
      key
      startStateConnection(where: $startStateConnectionWhere2) {
        edges {
          node {
            id
            name
          }
        }
      }
      endStateConnection(where: $endStateConnectionWhere2) {
        edges {
          node {
            id
            name
          }
        }
      }
      calendarOfSubSlaConnection(where: $calendarOfSubSlaConnectionWhere2) {
        edges {
          node {
            id
            name
          }
        }
      }
      time
      createdAt
      canExtendTime
      hasEscalation
      escalationTime
      subSlaType
    }
    subSlaAggregate(where: $subSlaAggregateWhere2) {
      count
    }
  }
}
    `;

/**
 * __useSubSlasQuery__
 *
 * To run a query within a React component, call `useSubSlasQuery` and pass it any options that fit your needs.
 * When your component renders, `useSubSlasQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSubSlasQuery({
 *   variables: {
 *      where: // value for 'where'
 *      subSlaWhere2: // value for 'subSlaWhere2'
 *      subSlaAggregateWhere2: // value for 'subSlaAggregateWhere2'
 *      startStateConnectionWhere2: // value for 'startStateConnectionWhere2'
 *      endStateConnectionWhere2: // value for 'endStateConnectionWhere2'
 *      calendarOfSubSlaConnectionWhere2: // value for 'calendarOfSubSlaConnectionWhere2'
 *   },
 * });
 */
export function useSubSlasQuery(baseOptions?: Apollo.QueryHookOptions<Types.SubSlasQuery, Types.SubSlasQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SubSlasQuery, Types.SubSlasQueryVariables>(SubSlasDocument, options);
      }
export function useSubSlasLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SubSlasQuery, Types.SubSlasQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SubSlasQuery, Types.SubSlasQueryVariables>(SubSlasDocument, options);
        }
export type SubSlasQueryHookResult = ReturnType<typeof useSubSlasQuery>;
export type SubSlasLazyQueryHookResult = ReturnType<typeof useSubSlasLazyQuery>;
export type SubSlasQueryResult = Apollo.QueryResult<Types.SubSlasQuery, Types.SubSlasQueryVariables>;
export const SlasByWorkflowDocument = gql`
    query SlasByWorkflow($where: WorkSpaceWorkFlowWhere, $slasWhere2: SlaWhere) @api(name: generalWorkspace) {
  workSpaceWorkFlowsConnection(where: $where) {
    edges {
      node {
        name
        slas {
          id
          name
        }
      }
    }
  }
}
    `;

/**
 * __useSlasByWorkflowQuery__
 *
 * To run a query within a React component, call `useSlasByWorkflowQuery` and pass it any options that fit your needs.
 * When your component renders, `useSlasByWorkflowQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSlasByWorkflowQuery({
 *   variables: {
 *      where: // value for 'where'
 *      slasWhere2: // value for 'slasWhere2'
 *   },
 * });
 */
export function useSlasByWorkflowQuery(baseOptions?: Apollo.QueryHookOptions<Types.SlasByWorkflowQuery, Types.SlasByWorkflowQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SlasByWorkflowQuery, Types.SlasByWorkflowQueryVariables>(SlasByWorkflowDocument, options);
      }
export function useSlasByWorkflowLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SlasByWorkflowQuery, Types.SlasByWorkflowQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SlasByWorkflowQuery, Types.SlasByWorkflowQueryVariables>(SlasByWorkflowDocument, options);
        }
export type SlasByWorkflowQueryHookResult = ReturnType<typeof useSlasByWorkflowQuery>;
export type SlasByWorkflowLazyQueryHookResult = ReturnType<typeof useSlasByWorkflowLazyQuery>;
export type SlasByWorkflowQueryResult = Apollo.QueryResult<Types.SlasByWorkflowQuery, Types.SlasByWorkflowQueryVariables>;
export const PenaltyParametersDocument = gql`
    query PenaltyParameters @api(name: generalWorkspace) {
  penaltyParameters {
    usageService
    serviceHDK
    biza
    createdAt
    updatedAt
    id
    key
  }
}
    `;

/**
 * __usePenaltyParametersQuery__
 *
 * To run a query within a React component, call `usePenaltyParametersQuery` and pass it any options that fit your needs.
 * When your component renders, `usePenaltyParametersQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePenaltyParametersQuery({
 *   variables: {
 *   },
 * });
 */
export function usePenaltyParametersQuery(baseOptions?: Apollo.QueryHookOptions<Types.PenaltyParametersQuery, Types.PenaltyParametersQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.PenaltyParametersQuery, Types.PenaltyParametersQueryVariables>(PenaltyParametersDocument, options);
      }
export function usePenaltyParametersLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.PenaltyParametersQuery, Types.PenaltyParametersQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.PenaltyParametersQuery, Types.PenaltyParametersQueryVariables>(PenaltyParametersDocument, options);
        }
export type PenaltyParametersQueryHookResult = ReturnType<typeof usePenaltyParametersQuery>;
export type PenaltyParametersLazyQueryHookResult = ReturnType<typeof usePenaltyParametersLazyQuery>;
export type PenaltyParametersQueryResult = Apollo.QueryResult<Types.PenaltyParametersQuery, Types.PenaltyParametersQueryVariables>;