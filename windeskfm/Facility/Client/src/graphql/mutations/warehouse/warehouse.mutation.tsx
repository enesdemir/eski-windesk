import gql from "graphql-tag";

export const CREATE_WAREHOUSE = gql`
  mutation CreateWarehouse($input: CreateWarehouseInput) @api(name: warehouse) {
    createWarehouse(input: $input) {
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
      }
      success
      message
      statusCode
    }
  }
`;

export const UPDATE_WAREHOUSE_OPERATION = gql`
  mutation UpdateWarehouse($input: UpdateWarehouseInput) @api(name: warehouse) {
    updateWarehouse(input: $input) {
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
      }
      success
      message
      statusCode
    }
  }
`;

export const DELETE_WAREHOUSE = gql`
  mutation DeleteWarehouse($input: DeleteWarehouseInput) @api(name: warehouse) {
    deleteWarehouse(input: $input) {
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
      }
      message
      statusCode
      success
    }
  }
`;
