import gql from "graphql-tag";

export const GET_CHECKLIST_TYPE = gql` 
query CheckListType($where: CheckListTypeWhere) @api(name: generalWorkspace) {
  checkListTypes(where: $where) {
    name
    code
    key
  }
}
`

