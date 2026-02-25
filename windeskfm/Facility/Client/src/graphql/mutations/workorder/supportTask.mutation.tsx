import gql from "graphql-tag";

export const START_CHECKLIST = gql`
mutation StartCheckListValueForSupport($startCheckListValueInput: StartCheckListValueInput!)@api(name: workspace) {
  startCheckListValueForSupport(startCheckListValueInput: $startCheckListValueInput) {
       id
      labels
  }
}
`;

export const ACCEPT_REGULATION = gql`
  mutation AcceptRegulationMessage($acceptRegulationMessageInput: AcceptRegulationMessageInput!) @api(name: workspace) {
    acceptRegulationMessage(acceptRegulationMessageInput: $acceptRegulationMessageInput) {
      id
    }
  }
`;

export const COMPLETE_CHECKLIST = gql`
  mutation UpdateCheckListValueStatusSupport($updateCheckListValueStatusInput: UpdateCheckListValueStatusInput!)
  @api(name: workspace) {
    updateCheckListValueStatus(updateCheckListValueStatusInput: $updateCheckListValueStatusInput) {
      id
    }
  }
`;

export const CREATE_CHECKITEM_VALUE = gql`
  mutation CreateCheckItemValueSupport($createCheckItemValueInput: CreateCheckItemValueInput!) @api(name: workspace) {
    createCheckItemValue(createCheckItemValueInput: $createCheckItemValueInput) {
      id
      key
      labels
    }
  }
`;

// export const ADD_EFFORT_TO_CHECKLIST = gql`
//   mutation SubmitChecklistValueEffort($submitChecklistValueEffortInput: [SubmitChecklistValueEffortInput!]!)
//   @api(name: workspace) {
//     submitChecklistValueEffort(submitChecklistValueEffortInput: $submitChecklistValueEffortInput) {
//       id
//     }
//   }
// `;

export const REQUEST_RESOURCE_FOR_CHECKLIST = gql`
  mutation SubTaskMaterialRequestForResource(
  $subTaskMaterialRequestInputForResource: SubTaskMaterialRequestInputForResource
) @api(name: workspace){
  subTaskMaterialRequestForResource(
    subTaskMaterialRequestInputForResource: $subTaskMaterialRequestInputForResource
  ) {
    id
  }
}
`;
