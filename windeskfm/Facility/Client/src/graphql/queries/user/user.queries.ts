import gql from "graphql-tag";

// export const GET_USER_INVENTORIES = gql` 
// query userInventory @api(name: user){
//     UserInventory {
//       id
//       labels
//       properties {
//         name
//         canDisplay
//         isDeleted
//         canDelete
//         createdBy
//         trId
//         updatedAt
//         createdAt
//       }
//       materials {
//         id
//         labels
//         properties {
//           name
//           canDisplay
//           isDeleted
//           canDelete
//           description
//           trId
//           tag
//           count
//           updatedAt
//           createdAt
//           referenceId
//           type
//           measurementUnit
//         }
//       }
//     }
//   }
// `
export const GET_USER_INVENTORY_SPARES = gql` 
query UserInventoryForSpares @api(name: user){
  userInventory {
    materials {
      type {
        properties {
          name
        }
        measurementUnit {
          properties {
            name
          }
        }
      }
      inventoryStoredInRelationShip {
        usable
      }
      properties {
        name
        count
        description
        createdAt
        updatedAt
        referenceId
      }
    }
  }
}
`

export const GET_USER_INVENTORY_RESOURCES = gql` 
query UserInventoryForResources @api(name: user){
  userInventoryForResource {
    materialsForResource {
      typeForResource {
        properties {
          name
        }
        measurementUnitForResource {
          properties {
            name
          }
        }
      }
      inventoryForResourceStoredInRelationShip {
        usable
      }
      properties {
        count
        createdAt
        description
        name
        referenceId
        updatedAt
      }
    }
  }
}
`

export const GET_PID_NO = gql` 
query getPidNo($employeeCategory: String) @api(name: user){
  getPid(employeeCategory: $employeeCategory)
}
`

export const GET_USER_SESSIONS = gql`
query UserSessions($uid: ID) @api(name: user){
  UserSessions(uid: $uid) {
    id
    username
    start
    lastAccess
    ipAddress
    uid
    userId
    rememberMe
    clients 
  }
}`