import gql from "graphql-tag";

// export const GET_WAREHOUSES_MATERIALS_GENERAL = gql`
//   query WareHousesGeneral($where: WareHouseWhere, $options: FacilitySpareOptions, $options2: FacilityResourceOptions)
//   @api(name: generalFacility) {
//     wareHouses(where: $where) {
//       name
//       storedInSpares(options: $options) {
//         url
//         spareOriginal
//         name
//         updatedAt
//         createdAt
//         wareHousesStoredInConnection {
//           edges {
//             reserved
//             amount
//           }
//         }
//       }
//       storedInSparesConnection {
//         totalCount
//       }
//       storedInResources(options: $options2) {
//         url
//         resourceOriginal
//         name
//         updatedAt
//         createdAt
//         wareHousesStoredInConnection {
//           edges {
//             reserved
//             amount
//           }
//         }
//       }
//       storedInResourcesConnection {
//         totalCount
//       }
//     }
//   }
// `;

//15-eki-2024
export const GET_WAREHOUSES_MATERIALS_GENERAL = gql`
query WareHousesGeneral($where: WareHouseWhere, $storedInResourcesConnectionWhere2: WareHouseStoredInResourcesConnectionWhere, $storedInSparesConnectionWhere2: WareHouseStoredInSparesConnectionWhere, $options: WareHouseOptions) 
@api(name: generalFacility){
  wareHouses(where: $where, options: $options) {
    name
    storedInResourcesConnection(where: $storedInResourcesConnectionWhere2) {
      edges {
        node {
          name
          url
          createdAt
          updatedAt
        }
        amount
        reserved
      }
      totalCount
    }
    storedInSparesConnection(where: $storedInSparesConnectionWhere2) {
      edges {
        node {
          name
          url
          createdAt
          updatedAt
        }
        reserved
        amount
      }
      totalCount
    }
  }
  }
`;




export const GET_WAREHOUSES_BY_IDS = gql`
  query WareHousesbyIDs($where: WareHouseWhere) @api(name: generalFacility) {
    wareHouses(where: $where) {
      name
      id
      key
    }
  }
`;

