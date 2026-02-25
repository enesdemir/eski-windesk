import gql from "graphql-tag";

export const GET_SPARE_BY_REFERENCE_IDS = gql`
  query GetSpareParts(
    $where: AssetSpareWhere
    $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere
  ) @api(name: generalAsset) {
    assetSpares(where: $where) {
      id
      count
      labels
      description
      name
      isDeleted
      isActive
      key
      assetType {
        measurementUnitByMeasurementUnitsConnection(where: $measurementUnitByMeasurementUnitsConnectionWhere2) {
          edges {
            node {
              name
              language
            }
          }
        }
      }
    }
  }
`;

export const GET_SPARES_WITH_WAREHOUSES_BY_REFERENCE_IDS = gql`
  query GetSparePartsWithWarehouses(
    $where: AssetSpareWhere
    $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere
    $storedInFacilityStructuresConnectionWhere2: AssetSpareStoredInFacilityStructuresConnectionWhere
  ) @api(name: generalAsset) {
    assetSpares(where: $where) {
      id
      count
      labels
      description
      name
      isDeleted
      isActive
      key
      assetType {
        measurementUnitByMeasurementUnitsConnection(where: $measurementUnitByMeasurementUnitsConnectionWhere2) {
          edges {
            node {
              name
              language
            }
          }
        }
      }
      storedInFacilityStructuresConnection(where: $storedInFacilityStructuresConnectionWhere2) {
        edges {
          amount
          reserved
          isDeleted
          node {
            id
            key
            name
            referenceId
            referenceLabel
          }
        }
      }
    }
  }
`;