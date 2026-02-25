import gql from "graphql-tag";

export const GET_ALL_MAINTENANCE_PRIORITY = gql`
  query MaintenancePrioritiys($options: MaintenancePrioritiyOptions, $where: MaintenancePrioritiyWhere)
  @api(name: generalWorkspace) {
    maintenancePrioritiys(options: $options, where: $where) {
      isDeleted
      realm
      name
      language
      id
      labels
      code
    }
  }
`;
