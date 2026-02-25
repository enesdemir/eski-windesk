import gql from "graphql-tag";

export const GET_TASK_TYPE_BY_ID = gql`
  query TaskTypesData($where: TaskTypeWhere, $childsWhere2: TaskTypePropertyWhere) @api(name: generalWorkspace) {
    taskTypes(where: $where) {
      name
      id
      childs (where: $childsWhere2) {
        name
        id
        variableName
      }
    }
  }
`;
