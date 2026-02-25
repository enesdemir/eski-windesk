import gql from "graphql-tag";

export const MOBILE_NOTIFICATION_TEMPLATE = gql`
  query mobileNotificationTemplates(
    $where: MobileNotificationTemplateMainWhere
    $parentOfMobileNotificationTemplateWhere2: MobileNotificationTemplateWhere
    $mobileNotificationTemplateMainConnectionWhere2: MobileNotificationTemplateMobileNotificationTemplateMainConnectionWhere
    $parentOfMobileNotificationTemplateConnectionWhere2: MobileNotificationTemplateMainParentOfMobileNotificationTemplateConnectionWhere
  )  @api(name: generalNotification) {
    mobileNotificationTemplateMains(where: $where) {
      name
      parentOfMobileNotificationTemplate(where: $parentOfMobileNotificationTemplateWhere2) {
        name
        title
        description
        id
        key
      }
      parentOfMobileNotificationTemplateConnection(where: $parentOfMobileNotificationTemplateConnectionWhere2) {
        totalCount
      }
    }
  }
`;
