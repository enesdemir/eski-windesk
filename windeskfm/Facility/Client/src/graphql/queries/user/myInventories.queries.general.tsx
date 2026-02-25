import gql from "graphql-tag";

export const GET_MY_INVENTORY = gql`
  query MyInventory(
    $where: UsersWhere
    $parentOfUsersWhere2: UserWhere
    $storedInMaterialsWhere2: MaterialWhere
    $options: QueryOptions
  ) @api(name: generalUser) {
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
