import * as Types from '../../types/site.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const PeopleDocument = gql`
    query People($where: PersonWhere, $periodWhere2: PeriodWhere, $options: PersonOptions, $periodOptions2: PeriodOptions, $debtWhere2: DebtWhere, $debtOptions2: DebtOptions, $userWhere2: VirtualUserWhere) @api(name: generalSite) {
  people(where: $where, options: $options) {
    uid
    user(where: $userWhere2) {
      userReferenceId
    }
    period(where: $periodWhere2, options: $periodOptions2) {
      name
      Debt(where: $debtWhere2, options: $debtOptions2) {
        amount
        dueDate
        isDeleted
        uid
        Space {
          name
        }
      }
    }
  }
}
    `;

/**
 * __usePeopleQuery__
 *
 * To run a query within a React component, call `usePeopleQuery` and pass it any options that fit your needs.
 * When your component renders, `usePeopleQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = usePeopleQuery({
 *   variables: {
 *      where: // value for 'where'
 *      periodWhere2: // value for 'periodWhere2'
 *      options: // value for 'options'
 *      periodOptions2: // value for 'periodOptions2'
 *      debtWhere2: // value for 'debtWhere2'
 *      debtOptions2: // value for 'debtOptions2'
 *      userWhere2: // value for 'userWhere2'
 *   },
 * });
 */
export function usePeopleQuery(baseOptions?: Apollo.QueryHookOptions<Types.PeopleQuery, Types.PeopleQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.PeopleQuery, Types.PeopleQueryVariables>(PeopleDocument, options);
      }
export function usePeopleLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.PeopleQuery, Types.PeopleQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.PeopleQuery, Types.PeopleQueryVariables>(PeopleDocument, options);
        }
export type PeopleQueryHookResult = ReturnType<typeof usePeopleQuery>;
export type PeopleLazyQueryHookResult = ReturnType<typeof usePeopleLazyQuery>;
export type PeopleQueryResult = Apollo.QueryResult<Types.PeopleQuery, Types.PeopleQueryVariables>;