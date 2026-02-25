import gql from "graphql-tag";

export const GET_WAREHOUSES_GENERAL = gql`
  query WareHouses(
    $options: WareHouseOptions
    $where: WareHouseWhere
    $wareHousesAggregateWhere2: WareHouseWhere
    $documentsWhere2: DocumentWhere
    $imagesWhere2: ImageWhere
  ) @api(name: generalFacility) {
    wareHouses(options: $options, where: $where) {
      name
      wareHouseCode
      type
      fifoLifo
      description
      id
      labels
      volume
      area
      canDelete
      canDisplay
      className
      createdAt
      createdBy
      endHour
      startHour
      key
      Images(where: $imagesWhere2) {
        name
        url
        main
        isDeleted
        id
      }
      Documents(where: $documentsWhere2) {
        name
        url
        isDeleted
        id
      }
      storedInSpares {
        count
      }
      IsABuilding {
        id
        name
        labels
      }
      IsAFloor {
        id
        labels
        name
      }
      IsASpace {
        id
        name
        labels
      }
      IsAJointSpace {
        id
        name
        labels
      }
      locationType
      authorizedGroupId
      Location
    }
    wareHousesAggregate(where: $wareHousesAggregateWhere2) {
      count
    }
  }
`;

export const GET_WAREHOUSE_MATERIALS_GENERAL = gql`
  query WareHouseMaterial($where: WareHouseWhere) @api(name: generalFacility) {
    wareHouses(where: $where) {
      id
      name
      storedInSparesConnection {
        edges {
          amount
          reserved
          node {
            spareOriginal
          }
        }
      }
    }
  }
`;
