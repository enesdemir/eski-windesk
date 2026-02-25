import gql from "graphql-tag";

export const CREATE_WAREHOUSE_STOCK_THRESHOLD = gql`
  mutation StockThreshold($input: StockThresholdInput) @api(name: warehouse) {
    StockThreshold(input: $input) {
      data {
        min
        max
        critic
        alarm
        WarehouseUid
        AssetUid
      }
      success
      message
      statusCode
    }
  }
`;
