import gql from "graphql-tag";

export const UPDATE_STOCK_THRESHOLD = gql`
  mutation UpdateStockThresholds($where: StockThresholdWhere, $update: StockThresholdUpdateInput)
  @api(name: generalWarehouse) {
    updateStockThresholds(where: $where, update: $update) {
      stockThresholds {
        uid
        isDeleted
      }
    }
  }
`;
