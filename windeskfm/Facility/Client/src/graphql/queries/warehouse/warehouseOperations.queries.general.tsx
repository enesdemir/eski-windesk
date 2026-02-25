import gql from "graphql-tag";

export const GET_WAREHOUSE_OPERATIONS = gql`
  query WarehouseOperations(
    $where: WarehouseOperationWhere
    $options: WarehouseOperationOptions
    $warehouseOperationsConnectionWhere2: WarehouseOperationWhere
  ) @api(name: generalWarehouse) {
    warehouseOperations(where: $where, options: $options) {
      uid
      isDeleted
      createdAt
      updatedAt
      trId
      realm
      amount
      description
      name
      tagNumber
      isActive
      type
      barCode
      unit
      operationDate
      operationType
      warehouseUid
      deliveryReason
      documentNo
      deliveryNoteNo
      purchaseRequestNo
      inventoryCountSlipNo
      delivererReferenceId
      deliveredByReferenceId
      supplierCompanyUID
      scrapReason
      fromWarehouseUid
      toWarehouseUid
      spaceReferenceId
      assetReferenceId
      assetType
      assetLOT
      assetSerialNumber
      assetExpiredDate
      Users {
        uid
        referenceId
        createdAt
      }
    }
    warehouseOperationsConnection(where: $warehouseOperationsConnectionWhere2) {
      totalCount
    }
  }
`;
