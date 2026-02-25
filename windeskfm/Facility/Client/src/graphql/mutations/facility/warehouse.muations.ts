import gql from "graphql-tag";

export const CREATE_WAREHOUSES = gql`
  mutation CreateWareHouse($createWareHouseInput: CreateWareHouseInput!) @api(name: facility) {
    createWareHouse(createWareHouseInput: $createWareHouseInput) {
      id
      labels
      properties {
        key
        name
        id
      }
    }
  }
`;

export const UPDATE_WAREHOUSES = gql`
  mutation UpdateWareHouse($updateWareHouseInput: UpdateWareHouseInput!) @api(name: facility) {
    updateWareHouse(updateWareHouseInput: $updateWareHouseInput) {
      id
      labels
    }
  }
`;

export const DELETE_WAREHOUSE = gql`
  mutation DeleteWareHouse($deleteWareHouseId: ID!) @api(name: facility) {
    deleteWareHouse(id: $deleteWareHouseId) {
      status
      message
    }
  }
`;
