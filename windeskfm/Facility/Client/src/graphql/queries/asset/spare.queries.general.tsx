import gql from "graphql-tag";

export const GET_SPARES = gql`
  query AssetSpares(
    $where: AssetSpareWhere
    $documentsWhere2: AssetServerDocumentWhere
    $imagesWhere2: AssetServerImageWhere
    $classifiedBySpareTypesWhere2: SpareTypeWhere
    $measurementUnitByMeasurementUnitsWhere2: MeasurementUnitWhere
    $options: AssetSpareOptions
    $assetSparesConnectionWhere2: AssetSpareWhere
  ) @api(name: generalAsset) {
    assetSpares(where: $where, options: $options) {
      name
      id
      key
      labels
      setNumber
      partNumber
      description
      createdAt
      tag
      tagNumber
      images(where: $imagesWhere2) {
        url
        main
        id
        name
        isDeleted
      }
      documents(where: $documentsWhere2) {
        url
        id
        name
        isDeleted
      }
      classifiedBySpareTypes(where: $classifiedBySpareTypesWhere2) {
        code
        name
      }
      assetType {
        name
        measurementUnitByMeasurementUnits(where: $measurementUnitByMeasurementUnitsWhere2) {
          name
          language
        }
      }
      count
    }
    assetSparesConnection (where: $assetSparesConnectionWhere2){
      totalCount
    }
  }


  

`;

export const SPARES = gql`
 
  query Spares($where: AssetSpareWhere,
   $imagesConnectionWhere2: AssetSpareImagesConnectionWhere,
    $documentsConnectionWhere2: AssetSpareDocumentsConnectionWhere, 
    $classifiedBySpareTypesConnectionWhere2: AssetSpareClassifiedBySpareTypesConnectionWhere,
     $assetTypeConnectionWhere2: AssetSpareAssetTypeConnectionWhere,
      $measurementUnitByMeasurementUnitsConnectionWhere2: TypeMeasurementUnitByMeasurementUnitsConnectionWhere,
       $assetSparesConnectionWhere2: AssetSpareWhere) @api(name: generalAsset) {
  assetSpares(where: $where) {
     name
      id
      key
      labels
      setNumber
      partNumber
      description
      createdAt
      tag
      tagNumber
      
    imagesConnection(where: $imagesConnectionWhere2) {
      edges {
        node {
        url
        main
        id
        name
        isDeleted
        }
      }
    }
    documentsConnection(where: $documentsConnectionWhere2) {
      edges {
        node {
           url
        id
        name
        isDeleted
        }
      }
    }
    classifiedBySpareTypesConnection(where: $classifiedBySpareTypesConnectionWhere2) {
      edges {
        node {
          name
          code
        }
      }
    }
    assetTypeConnection(where: $assetTypeConnectionWhere2) {
      edges {
        node {
          name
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
    count
  }
  assetSparesConnection(where: $assetSparesConnectionWhere2) {
    totalCount
  }
}

`;
