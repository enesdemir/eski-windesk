import { gql } from '@apollo/client';

export const COMPONENTS_FOR_STICKERS = gql`
  query ComponentsForStickers($where: AssetServerComponentWhere) @api(name: generalAsset) {
    assetServerComponents(where: $where) {
      id
      name
      assetIdentifier
      barCode
      serialNo
    }
  }
`;

export const COMPONENT_DETAILS_FOR_STICKER = gql`
  query ComponentDetailsForSticker($where: AssetServerComponentWhere) @api(name: generalAsset) {
    assetServerComponents(where: $where) {
      id
      name
      key
      assetIdentifier
      barCode
      serialNo
      tagNumber
      description
      installationDate
      warrantyStartDate
      warrantyDurationLabor
      warrantyDurationParts
      type
      className
      createdAt
      updatedAt
      trId
      parentId
      isActive
      isDeleted
      canDelete
      canDisplay
      externalNode
      tag
      locatedInFacilityStructures {
        name
        key
        id
        type
        class
        referenceId
        referenceLabel
        trId
        url
        urlType
        virtualPropertyField
      }
      systemsSystemOf {
        name
        key
        description
        className
        documents
        images
        externalIdentifier
        externalObject
        externalSystem
        isActive
        trId
      }
      classifiedByDurationUnits {
        name
        key
      }
      warrantyDurationUnitByDurationUnits {
        name
        key
      }
      createdByContacts {
        name
        key
        referenceId
        type
        url
        virtualPropertyField
      }
      warrantyGuarantorLaborByContacts {
        name
        key
        referenceId
        type
        url
        virtualPropertyField
      }
      warrantyGuarantorPartsByContacts {
        name
        key
        referenceId
        type
        url
        virtualPropertyField
      }
      hasVirtualRelationContacts {
        name
        key
        referenceId
        type
        url
        virtualPropertyField
      }
      images {
        url
        name
        main
        key
        description
        className
        canDelete
        canDisplay
        isActive
        isDeleted
      }
      documents {
        name
        url
        key
        className
        canDelete
        canDisplay
        isActive
        isDeleted
      }
    }
  }
`;
