import gql from "graphql-tag";

export const RESOURCES = gql`
  query Resources(
    $where: ResourceAssetTypeConnectionWhere
    $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere
    $resourcesWhere2: ResourceWhere
    $resourcesConnectionWhere2: ResourceWhere
    $measurementUnitByMeasurementUnitsWhere2: MeasurementUnitWhere
  ) @api(name: generalAsset) {
    resources(where: $resourcesWhere2) {
      name
      id
      key
      labels
      setNumber
      partNumber
      description
      createdAt
      tag
      assetTypeConnection(where: $where) {
        edges {
          node {
            name
            measurementUnitByMeasurementUnitsConnection(where: $measurementUnitByMeasurementUnitsConnectionWhere2) {
              edges {
                node {
                  language
                  name
                }
              }
            }
          }
        }
      }
      assetType {
        measurementUnitByMeasurementUnits(where: $measurementUnitByMeasurementUnitsWhere2) {
          language
          name
        }
      }
    }
    resourcesConnection(where: $resourcesConnectionWhere2) {
      totalCount
    }
  }
`;
