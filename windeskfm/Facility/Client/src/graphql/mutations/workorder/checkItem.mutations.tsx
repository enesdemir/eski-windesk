import gql from "graphql-tag";

export const CREATE_CHECKITEM = gql`
mutation CreateCheckItem($createCheckItemInput: CreateCheckItemInput!)  @api(name: workspace) {
  createCheckItem(createCheckItemInput: $createCheckItemInput) {
    id
    labels
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      tag
      key
      updatedAt
      canDisplay
      name
      documentRequired
      photoRequired
      inputType
    }
  }
}
`

export const UPDATE_CHECKITEM = gql`
mutation UpdateCheckItem($updateCheckItemInput: UpdateCheckItemInput!)  @api(name: workspace) {
  updateCheckItem(updateCheckItemInput: $updateCheckItemInput) {
    id
    labels
    properties {
      name
      tag
      inputType
      documentRequired
      description
      photoRequired
    }
  }
}
`

export const DELETE_CHECKITEM = gql`
mutation DeleteCheckItem($deleteCheckItemInput: DeleteCheckItemInput!) @api(name: workspace) {
  deleteCheckItem(deleteCheckItemInput: $deleteCheckItemInput) {
    id
    labels
    properties {
      description
      className
      externalNode
      isActive
      trId
      createdAt
      isDeleted
      canDelete
      id
      tag
      key
      updatedAt
      canDisplay
      name
      documentRequired
      photoRequired
      inputType
    }
  }
}
`