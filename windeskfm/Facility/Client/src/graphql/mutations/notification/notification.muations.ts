import gql from "graphql-tag";

export const CREATE_EMAIL_TEMPLATE = gql`
  mutation CreateEmailTemplate($input: CreateEmailTemplateInput!) @api(name: notification) {
    createEmailTemplate(input: $input) {
      templateJson
    }
  }
`;

export const UPDATE_EMAIL_TEMPLATE = gql`
  mutation UpdateEmailTemplate($input: UpdateEmailTemplateInput!) @api(name: notification) {
    updateEmailTemplate(input: $input) {
      name
      templateJson
    }
  }
`;

export const DELETE_EMAIL_TEMPLATE = gql`
  mutation DeleteEmailTemplate($input: DeleteEmailTemplateInput!) @api(name: notification) {
    deleteEmailTemplate(input: $input) {
      name
    }
  }
`;

export const CREATE_MOBILE_NOTIFICATION_TEMPLATE = gql`
  mutation CreateMobileNotificationTemplate($input: CreateMobileNotificationTemplateInput!) @api(name: notification) {
    createMobileNotificationTemplate(input: $input) {
      name
      title
      description
    }
  }
`;

export const UPDATE_MOBILE_NOTIFICATION_TEMPLATE = gql`
  mutation UpdateMobileNotificationTemplate($input: UpdateMobileNotificationTemplateInput!) @api(name: notification) {
    updateMobileNotificationTemplate(input: $input) {
      name
      title
      description
    }
  }
`;

export const DELETE_MOBILE_NOTIFICATION_TEMPLATE = gql`
  mutation DeleteMobileNotificationTemplate($input: DeleteMobileNotificationTemplateInput!) @api(name: notification) {
    deleteMobileNotificationTemplate(input: $input) {
      name
      title
      description
    }
  }
`;
