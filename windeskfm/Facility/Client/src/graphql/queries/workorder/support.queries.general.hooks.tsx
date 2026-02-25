import * as Types from '../../types/workorder.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const SupportMainNodesDocument = gql`
    query SupportMainNodes($where: SupportTypeWhere, $supportMainNodesWhere2: SupportMainNodeWhere, $supportMainWhere2: SupportMainWhere, $statusConnectionWhere2: SupportMainStatusConnectionWhere, $willBeAppliedToComponentsConnectionWhere2: ComponentsMainWillBeAppliedToComponentsConnectionWhere, $willBeAppliedToFacilityStructuresConnectionWhere2: FacilityStructuresMainWillBeAppliedToFacilityStructuresConnectionWhere, $willBeAppliedToSystemConnectionWhere2: SystemsMainWillBeAppliedToSystemConnectionWhere) @api(name: generalWorkspace) {
  supportMainNodes(where: $supportMainNodesWhere2) {
    SupportMain(where: $supportMainWhere2) {
      name
      key
      description
      id
      labels
      updatedAt
      createdAt
      endDate
      startDate
      tags
      Systems {
        willBeAppliedToSystem {
          name
          labels
          key
          id
        }
        willBeAppliedToSystemConnection(where: $willBeAppliedToSystemConnectionWhere2) {
          edges {
            node {
              id
              referenceId
            }
          }
        }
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
      SupportType(where: $where) {
        name
        language
      }
      WorkSpaceSupportMains {
        key
        id
        workFlows {
          name
        }
        previewScheduler {
          startDate
          endDate
        }
      }
      scopeType
      prioritiy {
        name
        language
      }
      createdbyUsers {
        key
        referenceId
      }
      StatusConnection(where: $statusConnectionWhere2) {
        edges {
          node {
            code
            name
          }
        }
      }
      responsibleUser {
        key
        referenceId
      }
    }
  }
}
    `;

/**
 * __useSupportMainNodesQuery__
 *
 * To run a query within a React component, call `useSupportMainNodesQuery` and pass it any options that fit your needs.
 * When your component renders, `useSupportMainNodesQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useSupportMainNodesQuery({
 *   variables: {
 *      where: // value for 'where'
 *      supportMainNodesWhere2: // value for 'supportMainNodesWhere2'
 *      supportMainWhere2: // value for 'supportMainWhere2'
 *      statusConnectionWhere2: // value for 'statusConnectionWhere2'
 *      willBeAppliedToComponentsConnectionWhere2: // value for 'willBeAppliedToComponentsConnectionWhere2'
 *      willBeAppliedToFacilityStructuresConnectionWhere2: // value for 'willBeAppliedToFacilityStructuresConnectionWhere2'
 *      willBeAppliedToSystemConnectionWhere2: // value for 'willBeAppliedToSystemConnectionWhere2'
 *   },
 * });
 */
export function useSupportMainNodesQuery(baseOptions?: Apollo.QueryHookOptions<Types.SupportMainNodesQuery, Types.SupportMainNodesQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.SupportMainNodesQuery, Types.SupportMainNodesQueryVariables>(SupportMainNodesDocument, options);
      }
export function useSupportMainNodesLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.SupportMainNodesQuery, Types.SupportMainNodesQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.SupportMainNodesQuery, Types.SupportMainNodesQueryVariables>(SupportMainNodesDocument, options);
        }
export type SupportMainNodesQueryHookResult = ReturnType<typeof useSupportMainNodesQuery>;
export type SupportMainNodesLazyQueryHookResult = ReturnType<typeof useSupportMainNodesLazyQuery>;
export type SupportMainNodesQueryResult = Apollo.QueryResult<Types.SupportMainNodesQuery, Types.SupportMainNodesQueryVariables>;
export const WorkSpaceSupportMainsDocument = gql`
    query WorkSpaceSupportMains($where: WorkSpaceSupportMainWhere, $imagesWhere2: ImageWhere, $documentsWhere2: DocumentWhere) @api(name: generalWorkspace) {
  workSpaceSupportMains(where: $where) {
    name
    id
    images(where: $imagesWhere2) {
      name
      id
      url
    }
    documents(where: $documentsWhere2) {
      name
      id
      url
    }
  }
}
    `;

/**
 * __useWorkSpaceSupportMainsQuery__
 *
 * To run a query within a React component, call `useWorkSpaceSupportMainsQuery` and pass it any options that fit your needs.
 * When your component renders, `useWorkSpaceSupportMainsQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useWorkSpaceSupportMainsQuery({
 *   variables: {
 *      where: // value for 'where'
 *      imagesWhere2: // value for 'imagesWhere2'
 *      documentsWhere2: // value for 'documentsWhere2'
 *   },
 * });
 */
export function useWorkSpaceSupportMainsQuery(baseOptions?: Apollo.QueryHookOptions<Types.WorkSpaceSupportMainsQuery, Types.WorkSpaceSupportMainsQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.WorkSpaceSupportMainsQuery, Types.WorkSpaceSupportMainsQueryVariables>(WorkSpaceSupportMainsDocument, options);
      }
export function useWorkSpaceSupportMainsLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.WorkSpaceSupportMainsQuery, Types.WorkSpaceSupportMainsQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.WorkSpaceSupportMainsQuery, Types.WorkSpaceSupportMainsQueryVariables>(WorkSpaceSupportMainsDocument, options);
        }
export type WorkSpaceSupportMainsQueryHookResult = ReturnType<typeof useWorkSpaceSupportMainsQuery>;
export type WorkSpaceSupportMainsLazyQueryHookResult = ReturnType<typeof useWorkSpaceSupportMainsLazyQuery>;
export type WorkSpaceSupportMainsQueryResult = Apollo.QueryResult<Types.WorkSpaceSupportMainsQuery, Types.WorkSpaceSupportMainsQueryVariables>;