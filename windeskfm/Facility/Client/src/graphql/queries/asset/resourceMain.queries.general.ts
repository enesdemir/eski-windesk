import gql from "graphql-tag";

export const GET_SPARE_BY_REFERENCE_IDS = gql`
  query GetResources(
    $where: ResourceWhere
    $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere
  ) @api(name: generalAsset) {
    resources(where: $where) {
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

export const GET_RESOURCES_WITH_WAREHOUSES_BY_REFERENCE_IDS = gql`
  query GetResourcesWithWarehouses(
    $where: ResourceWhere
    $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere
    $storedInFacilityStructuresConnectionWhere2: ResourceStoredInFacilityStructuresConnectionWhere
  ) @api(name: generalAsset) {
    resources(where: $where) {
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