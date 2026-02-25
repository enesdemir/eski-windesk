import gql from "graphql-tag";

export const GET_CHECKLISTS = gql`
  query Checklists(
    $where: CheckListMainWhere
    $parentOfCheckListWhere2: CheckListWhere
    $options: CheckListOptions
    $parentOfCheckListAggregateWhere2: CheckListWhere
    $checkListTypeConnectionWhere2: CheckListCheckListTypeConnectionWhere
  ) @api(name: generalWorkspace) {
    checkListMains(where: $where) {
      parentOfCheckList(where: $parentOfCheckListWhere2, options: $options) {
        createdAt
        description
        id
        labels
        name
        tag
        key
        estimatedTime
        timeType
        versionNo
        validityStatus
        isActive
        checkListTypeConnection {
          edges {
            node {
              name
              code
              key
            }
          }
        }
      }
      parentOfCheckListAggregate(where: $parentOfCheckListAggregateWhere2) {
        count
      }
    }
  }
`;

export const GET_CHECKITEMS_BY_CHECKLIST_ID = gql`
  query CheckItems(
    $where: CheckListWhere
    $includesOfCheckItemsWhere2: CheckItemWhere
    $options: CheckItemOptions
    $checkListMainsWhere2: CheckListMainWhere
  ) @api(name: generalWorkspace) {
    checkListMains(where: $checkListMainsWhere2) {
      parentOfCheckList(where: $where) {
        id
        labels
        key
        name
        checkItemOrder
        includesOfCheckItems(where: $includesOfCheckItemsWhere2, options: $options) {
          id
          labels
          createdAt
          description
          documentRequired
          isRequired
          inputType
          isActive
          key
          name
          photoRequired
          tag
          sortUUID
        }
        includesOfCheckItemsAggregate {
          count
        }
      }
    }
  }
`;
export const GET_REGULATION_BY_CHECKLIST_ID = gql`
  query HasRegulations($where: CheckListWhere, $hasRegulationsWhere2: RegulationWhere, $options: RegulationOptions)
  @api(name: generalWorkspace) {
    checkListMains {
      parentOfCheckList(where: $where) {
        hasRegulations(where: $hasRegulationsWhere2, options: $options) {
          id
          labels
          createdAt
          description
          isActive
          key
          name
          tag
        }
      }
    }
  }
`;
