import { gql } from '@apollo/client';

export const SPACES_FOR_STICKERS = gql`
  query SpacesForStickers($where: SpaceWhere) @api(name: generalFacility) {
    spaces(where: $where) {
      id
      name
      architecturalCode
    }
  }
`;

export const SPACE_DETAILS_FOR_STICKER = gql`
  query SpaceDetailsForSticker($where: SpaceWhere) @api(name: generalFacility) {
    spaces(where: $where) {
      id
      name
      key
      code
      architecturalCode
      architecturalName
      description
      grossArea
      netArea
      usableHeight
      roomTag
      phoneNumbers
      floorOfSpace {
        name
        key
        blockOfFloor {
          name
          key
          buildingOfBlock {
            name
            key
          }
        }
      }
      usageBySpaceUsageTypes {
        name
      }
      statusByFacilityStatuses {
        name
      }
    }
  }
`;
