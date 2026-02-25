import gql from "graphql-tag";

export const GET_ALL_WAREHOUSES = gql`
  query WareHouses @api(name: facility) {
    wareHouses {
      id
      labels
      properties {
        name
        canDisplay
        isDeleted
        canDelete
        description
        endHour
        startHour
        createdBy
        fifoLifo
        structureType
        className
        trId
        tag
        area
        volume
        width
        length
        height
        updatedAt
        createdAt
        type
        userReferenceId
        wareHouseCode
      }
      location {
        id
        labels
        name
      }
    }
  }
`;

export const GET_WAREHOUSE = gql`
  query WareHouse($wareHouseId: Int!) @api(name: facility) {
    wareHouse(id: $wareHouseId) {
      id
      labels
      properties {
        name
        canDisplay
        isDeleted
        canDelete
        description
        endHour
        startHour
        createdBy
        fifoLifo
        structureType
        className
        trId
        tag
        area
        volume
        width
        length
        height
        updatedAt
        createdAt
        type
        userReferenceId
        wareHouseCode
      }
      materials {
        id
        labels
        properties {
          name
          canDisplay
          isDeleted
          canDelete
          description
          trId
          tag
          count
          updatedAt
          createdAt
          type
          measurementUnit
          referenceId
        }
      }
      location {
        id
        labels
        name
      }
    }
  }
`;
