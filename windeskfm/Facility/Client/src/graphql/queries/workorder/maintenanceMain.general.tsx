import gql from "graphql-tag";

export const GET_MAINTENANCE_MAIN = gql`
  query MaintenanceMains($where: MaintenanceMainWhere) @api(name: generalWorkspace) {
    maintenanceMains(where: $where) {
      id
      Tasks {
        id
      }
    }
  }
`;
