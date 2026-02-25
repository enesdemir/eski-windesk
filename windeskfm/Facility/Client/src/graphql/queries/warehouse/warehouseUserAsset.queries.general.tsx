import gql from "graphql-tag";

export const GET_WAREHOUSEUSERASSETS = gql`
  query Assets($where: VirtualUserWhere) @api(name: generalWarehouse) {
    virtualUsers(where: $where) {
      referenceId
      Assets {
        amount
        referenceId
        isDeleted
        expireDate
      }
    }
  }
`;
