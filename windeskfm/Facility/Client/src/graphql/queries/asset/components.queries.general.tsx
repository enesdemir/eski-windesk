import gql from "graphql-tag";

export const GET_COMPONENTS_BY_KEYS = gql`
  query GetComponentsByKeys(
    $options: ComponentOptions
    $where: ComponentWhere
    $componentsConnectionWhere2: ComponentWhere
    $warrantyDurationUnitByDurationUnitsWhere2: DurationUnitWhere
    $componentTypeWhere2: TypeWhere
    $measurementUnitByMeasurementUnitsWhere2: MeasurementUnitWhere
  ) @api(name: generalAsset) {
    components(options: $options, where: $where) {
      key
      name
      description
      tagNumber
      id
      barCode
      assetIdentifier
      installationDate
      warrantyDurationLabor
      warrantyDurationParts
      warrantyStartDate
      serialNo
      tag
      isDesigoComponent
      createdAt
      entegrasyonID
      ComponentType(where: $componentTypeWhere2) {
        id
        name
        isDeleted
        measurementUnitByMeasurementUnits(where: $measurementUnitByMeasurementUnitsWhere2) {
          name
          language
        }
      }
      LocatedInFacilityStructures {
        name
        key
        id
        referenceId
      }
      warrantyDurationUnitByDurationUnits(where: $warrantyDurationUnitByDurationUnitsWhere2) {
        name
        language
        id
        isDeleted
      }
      createdByContacts {
        id
        name
        referenceId
        isDeleted
      }
    }
    componentsConnection(where: $componentsConnectionWhere2) {
      totalCount
    }
  }
`;
