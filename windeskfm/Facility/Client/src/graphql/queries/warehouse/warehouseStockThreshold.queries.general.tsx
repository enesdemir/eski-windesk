import gql from "graphql-tag";

export const GET_STOCK_THRESHOLDS = gql`
  query StockThresholds($where: StockThresholdWhere, $options: StockThresholdOptions) @api(name: generalWarehouse) {
    stockThresholds(where: $where, options: $options) {
      uid
      isDeleted
      createdAt
      updatedAt
      trId
      realm
      min
      max
      critic
      alarm
      Warehouse {
        uid
        name
      }
      Assets {
        LOT
        uid
        type
        referenceId
      }
    }
  }
`;
