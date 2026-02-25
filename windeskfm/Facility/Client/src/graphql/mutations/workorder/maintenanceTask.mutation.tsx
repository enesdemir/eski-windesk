import gql from "graphql-tag";

export const START_CHECKLIST = gql`
  mutation StartCheckListValue($startCheckListValueInput: StartCheckListValueInput!) @api(name: workspace) {
    startCheckListValue(startCheckListValueInput: $startCheckListValueInput) {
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
  mutation UpdateCheckListValueStatus($updateCheckListValueStatusInput: UpdateCheckListValueStatusInput!)
  @api(name: workspace) {
    updateCheckListValueStatus(updateCheckListValueStatusInput: $updateCheckListValueStatusInput) {
      id
    }
  }
`;

export const CREATE_CHECKITEM_VALUE = gql`
  mutation CreateCheckItemValue($createCheckItemValueInput: CreateCheckItemValueInput!) @api(name: workspace) {
    createCheckItemValue(createCheckItemValueInput: $createCheckItemValueInput) {
      id
      key
      labels
    }
  }
`;

export const ADD_EFFORT_TO_CHECKLIST = gql`
  mutation SubmitChecklistValueEffort($submitChecklistValueEffortInput: [SubmitChecklistValueEffortInput!]!)
  @api(name: workspace) {
    submitChecklistValueEffort(submitChecklistValueEffortInput: $submitChecklistValueEffortInput) {
      id
    }
  }
`;

export const USE_SPARE_PART_IN_CHECKLIST = gql`
  mutation AddNodeToSubTask($addNodeToSubTaskInput: [AddNodeToSubTaskInput]!) @api(name: workspace) {
    addNodeToSubTask(addNodeToSubTaskInput: $addNodeToSubTaskInput)
  }
`;

export const REQUEST_MATERIAL_FOR_CHECKLIST = gql`
  mutation SubTaskMaterialRequest($subTaskMaterialRequestInput: SubTaskMaterialRequestInput) @api(name: workspace) {
    subTaskMaterialRequest(subTaskMaterialRequestInput: $subTaskMaterialRequestInput) {
      id
    }
  }
`;
