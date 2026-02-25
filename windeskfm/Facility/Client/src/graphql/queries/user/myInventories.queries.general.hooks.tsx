import * as Types from '../../types/user.generalTypes.d';

import { gql } from '@apollo/client';
import * as Apollo from '@apollo/client';
const defaultOptions = {} as const;

export const MyInventoryDocument = gql`
    query MyInventory($where: UsersWhere, $parentOfUsersWhere2: UserWhere, $storedInMaterialsWhere2: MaterialWhere, $options: QueryOptions) @api(name: generalUser) {
  users(where: $where) {
    uid
    name
    parentOfUsers(where: $parentOfUsersWhere2) {
      uid
      username
      firstName
      inventory {
        storedInMaterials(where: $storedInMaterialsWhere2, options: $options) {
          ... on Spare {
            uid
            name
            referenceId
            measurementUnit
            inventoriesStoredInConnection {
              edges {
                amount
              }
            }
          }
          ... on Resource {
            uid
            name
            referenceId
            measurementUnit
            inventoriesStoredInConnection {
              edges {
                amount
              }
            }
          }
        }
        storedInMaterialsConnection {
          totalCount
        }
      }
    }
  }
}
    `;

/**
 * __useMyInventoryQuery__
 *
 * To run a query within a React component, call `useMyInventoryQuery` and pass it any options that fit your needs.
 * When your component renders, `useMyInventoryQuery` returns an object from Apollo Client that contains loading, error, and data properties
 * you can use to render your UI.
 *
 * @param baseOptions options that will be passed into the query, supported options are listed on: https://www.apollographql.com/docs/react/api/react-hooks/#options;
 *
 * @example
 * const { data, loading, error } = useMyInventoryQuery({
 *   variables: {
 *      where: // value for 'where'
 *      parentOfUsersWhere2: // value for 'parentOfUsersWhere2'
 *      storedInMaterialsWhere2: // value for 'storedInMaterialsWhere2'
 *      options: // value for 'options'
 *   },
 * });
 */
export function useMyInventoryQuery(baseOptions?: Apollo.QueryHookOptions<Types.MyInventoryQuery, Types.MyInventoryQueryVariables>) {
        const options = {...defaultOptions, ...baseOptions}
        return Apollo.useQuery<Types.MyInventoryQuery, Types.MyInventoryQueryVariables>(MyInventoryDocument, options);
      }
export function useMyInventoryLazyQuery(baseOptions?: Apollo.LazyQueryHookOptions<Types.MyInventoryQuery, Types.MyInventoryQueryVariables>) {
          const options = {...defaultOptions, ...baseOptions}
          return Apollo.useLazyQuery<Types.MyInventoryQuery, Types.MyInventoryQueryVariables>(MyInventoryDocument, options);
        }
export type MyInventoryQueryHookResult = ReturnType<typeof useMyInventoryQuery>;
export type MyInventoryLazyQueryHookResult = ReturnType<typeof useMyInventoryLazyQuery>;
export type MyInventoryQueryResult = Apollo.QueryResult<Types.MyInventoryQuery, Types.MyInventoryQueryVariables>;