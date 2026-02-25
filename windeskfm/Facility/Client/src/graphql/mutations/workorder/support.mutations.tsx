import gql from "graphql-tag";

export const CREATE_SUPPORT_PLAN = gql`
  mutation CreateSupportPlan($createSupportInput: CreateWorkSpaceSupportMainInput) @api(name: workspace) {
    createSupportPlan(createSupportInput: $createSupportInput) {
      id
      labels
      key
    }
  }
`;
export const DELETE_SUPPORT_PLAN_AND_RELATIONS = gql`
  mutation RollbackSupportPlanCreation($workSpaceSupportMainId: Int) {
    rollbackSupportPlanCreation(WorkSpaceSupportMainId: $workSpaceSupportMainId) {
      status
      message
    }
  }
`;
export const CANCEL_SUPPORT_PLAN = gql`
  mutation CancelSupportPlans($supportMainIds: [Int]) @api(name: workspace) {
    cancelSupportPlans(supportMainIds: $supportMainIds) {
      status
      message
    }
  }
`;
export const UPDATE_SUPPORT_PLAN = gql`
  mutation UpdateSupportPlan($updateSupportPlanInput: UpdateSupportPlanInput) @api(name: workspace) {
    updateSupportPlan(updateSupportPlanInput: $updateSupportPlanInput) {
      status
      message
    }
  }
`;
