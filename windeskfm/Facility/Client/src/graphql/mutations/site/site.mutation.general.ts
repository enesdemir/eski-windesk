import gql from "graphql-tag";

export const CREATE_FINANCE_SETTINGS_DATA = gql`
  mutation CreateFinanceSettings($input: [FinanceSettingCreateInput!]!) @api(name: generalSite) {
    createFinanceSettings(input: $input) {
      __typename
    }
  }
`;
export const UPDATE_FINANCE_SETTINGS_DATA = gql`
  mutation UpdateFinanceSettings($where: FinanceSettingWhere, $update: FinanceSettingUpdateInput)
  @api(name: generalSite) {
    updateFinanceSettings(where: $where, update: $update) {
      __typename
    }
  }
  
`;

export const CREATE_HUMAN_RESOURCES_SETTINGS_DATA = gql`
  mutation CreateHumanResourcesSettings($input: [HumanResourcesSettingCreateInput!]!) @api(name: generalSite) {
    createHumanResourcesSettings(input: $input) {
      __typename
    }
  }
`;

export const UPDATE_HUMAN_RESOURCES_SETTINGS_DATA = gql`
mutation UpdateHumanResourcesSettings($update: HumanResourcesSettingUpdateInput, $where: HumanResourcesSettingWhere) @api(name: generalSite){
  updateHumanResourcesSettings(update: $update, where: $where) {
    __typename
  }
}
`;
