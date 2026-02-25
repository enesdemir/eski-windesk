import gql from "graphql-tag";

export const CREATE_WAREHOUSE_OPERATION = gql`
  mutation WarehouseOperation($input: WarehouseOperationInput) @api(name: warehouse) {
    warehouseOperation(input: $input) {
      success
      statusCode
      message
      data {
        code
        name
        description
        type
        status
        area
        volume
        openingTime
        closingTime
        requestType
        spaceKey
      }
    }
  }
`;
