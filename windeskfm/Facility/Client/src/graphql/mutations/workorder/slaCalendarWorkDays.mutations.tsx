import gql from "graphql-tag";

export const CREATE_SLA_CALENDAR_WORK_DAYS = gql`
  mutation AddWorkingHours($addWorkingHoursInput: WorkingHoursInput!) @api(name: workspace) {
    addWorkingHours(addWorkingHoursInput: $addWorkingHoursInput) {
      id
      canCopied
      canDelete
      code
      isActive
      isDeleted
      name
    }
  }
`;
