import gql from "graphql-tag";

export const CREATE_SPARE = gql`
mutation CreateSpare($createSpareInput: CreateSpareInput!) @api(name: asset) {
  createSpare(createSpareInput: $createSpareInput) {
    id
    labels
    spareProperties {
      structureTypeLabel
      structureTypeId
      setNumber
      supplier
      type
      tagNumber
      partNumber
      parentId
      images
      externalNode
      documents
      count
      category
      key
    }
  }
}
`;

export const UPDATE_SPARE = gql`
mutation UpdateSpare($updateSpareInput: UpdateSpareInput!) @api(name: asset) {
  updateSpare(updateSpareInput: $updateSpareInput) {
    id
    labels
    spareProperties {
      type
      tagNumber
      supplier
      structureTypeLabel
      structureTypeId
      setNumber
      partNumber
      parentId
      images
      externalNode
      documents
      count
      category
      key
    }
  }
}
`;

export const ADD_SPARE_TO_WAREHOUSE = gql`
mutation SpareAddToWareHouse($spareAddToWareHouseInput: SpareAddToWareHouseInput!) @api(name: asset) {
  spareAddToWareHouse(spareAddToWareHouseInput: $spareAddToWareHouseInput)
}
`;

export const ADD_RESOURCE_TO_WAREHOUSE = gql`
mutation ResourceAddToWareHouse($resourceAddToWareHouseInput: ResourceAddToWareHouseInput!)@api(name: asset) {
  resourceAddToWareHouse(resourceAddToWareHouseInput: $resourceAddToWareHouseInput)
}
`;