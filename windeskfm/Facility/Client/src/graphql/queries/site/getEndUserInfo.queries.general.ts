import { gql } from "@apollo/client";

export const GET_END_USER_INFO = gql`
  query VirtualUsers($where: VirtualUserWhere) @api(name: generalSite) {
    virtualUsers(where: $where) {
      person {
        period {
          space {
            Site {
              city
              cityCode
              name
              street
              postalCode
              country
              avenue
              Address {
                street
                doorNumber
                city
                country
              }
              doorNumber
              ownerShipStartDate
              district
            }
          }
          startDate
          name
          endDate
          subNo
          Debt {
            dueDate
            amount
          }
        }
        personType
      }
    }
  }
`;
