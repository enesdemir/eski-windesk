import gql from "graphql-tag";

export const GET_WAREHOUSES = gql`
  query Warehouses(
    $where: WarehouseWhere
    $options: WarehouseOptions
    $assetsWhere2: VirtualAssetWhere
    $warehousesConnectionWhere2: WarehouseWhere
    $assetsOptions2: VirtualAssetOptions
    $assetsConnectionWhere2: WarehouseAssetsConnectionWhere
  ) @api(name: generalWarehouse) {
    warehouses(where: $where, options: $options) {
      uid
      isDeleted
      createdAt
      updatedAt
      trId
      realm
      code
      name
      type
      status
      area
      volume
      openingTime
      closingTime
      description
      requestType
      Assets(where: $assetsWhere2, options: $assetsOptions2) {
        amount
        LOT
        serialNumber
        expireDate
        createdAt
        isDeleted
        referenceId
        uid
        type
        __typename
      }
      Users {
        uid
        referenceId
        createdAt
        __typename
      }
      __typename
      AssetsConnection(where: $assetsConnectionWhere2) {
        totalCount
      }
      Space {
        referenceId
      }
    }
    warehousesConnection(where: $warehousesConnectionWhere2) {
      totalCount
      __typename
    }
  }
`;
