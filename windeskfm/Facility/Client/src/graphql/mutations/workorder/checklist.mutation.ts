import gql from "graphql-tag";

export const CREATE_CHECKLIST = gql`
mutation CreateCheckList($createCheckListInput: CreateCheckListInput!) @api(name: workspace){
  createCheckList(createCheckListInput: $createCheckListInput) {
    id
    labels
    checkItemOrder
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
      estimatedTime
      timeType
      versionNo
      validityStatus
    }
  }
}
`;

export const CREATE_CHECKLIST_REGULATION = gql`
mutation CreateRegulation($createRegulationInput: CreateRegulationInput!) @api(name: workspace){
  createRegulation(createRegulationInput: $createRegulationInput) {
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
    }
  }
}
`;

export const UPDATE_CHECKLIST = gql`
mutation UpdateCheckList($updateCheckListInput: UpdateCheckListInput!) @api(name: workspace){
  updateCheckList(updateCheckListInput: $updateCheckListInput) {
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
    }
  }
}
`;

export const UPDATE_CHECKLIST_REGULATION = gql`
mutation UpdateRegulation($updateRegulationInput: UpdateRegulationInput!) @api(name: workspace){
  updateRegulation(updateRegulationInput: $updateRegulationInput) {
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
    }
  }
}
`;

export const DELETE_CHECKLIST = gql`
mutation DeleteCheckList($deleteCheckListInput: DeleteCheckListInput!) @api(name: workspace){
  deleteCheckList(deleteCheckListInput: $deleteCheckListInput) {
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
    }
  }
}
`;

export const CREATE_CHECK_ITEM_RELATION = gql`
mutation CreateCheckListCheckItemRelation($createCheckItemRelationInput: CheckItemRelationInput!) @api(name: workspace){
  createCheckListCheckItemRelation(createCheckItemRelationInput: $createCheckItemRelationInput) {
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
    }
  }
}
`;

export const DELETE_CHECK_ITEM_RELATION = gql`
mutation DeleteCheckListCheckItemRelation($deleteCheckItemRelationInput: DeleteCheckItemRelationInput!) @api(name: workspace){
  deleteCheckListCheckItemRelation(deleteCheckItemRelationInput: $deleteCheckItemRelationInput) {
    id
    labels
  }
}
`;

export const DELETE_CHECKLIST_REGULATION = gql`
mutation DeleteRegulation($deleteRegulationInput: DeleteRegulationInput!) @api(name: workspace){
  deleteRegulation(deleteRegulationInput: $deleteRegulationInput) {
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
    }
  }
}
`;
