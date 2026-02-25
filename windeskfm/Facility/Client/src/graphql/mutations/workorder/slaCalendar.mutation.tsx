import gql from "graphql-tag";

export const CREATE_SLA_CALENDAR = gql`
  mutation CreateSlaCalendar($createSlaCalendarInput: CreateSlaCalendarInput!) @api(name: workspace) {
    createSlaCalendar(createSlaCalendarInput: $createSlaCalendarInput) {
      id
      key
      isActive
      isDeleted
      canDisplay
      canDelete
      createdAt
      updatedAt
      name
      description
      tag
    }
  }

  mutation DeleteSlaCalendar($deleteSlaCalendarInput: CreateSlaCalendarInput!) @api(name: workspace) {
    deleteSlaCalendar(deleteSlaCalendarInput: $deleteSlaCalendarInput) {
      id
    }
  }
`;

export const UPDATE_SLA_CALENDAR = gql`
  mutation UpdateSlaCalendar($updateSlaCalendar: CreateSlaCalendarInput!) @api(name: workspace) {
    updateSlaCalendar(updateSlaCalendar: $updateSlaCalendar) {
      id
    }
  }
`;
