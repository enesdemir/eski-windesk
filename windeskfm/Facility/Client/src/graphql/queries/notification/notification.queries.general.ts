import gql from "graphql-tag";


export const NOTIFICATION_NODES = gql`
query NotificationNodes($where: NotificationUserTypeMainWhere, $parentOfNotificationUserTypeWhere2: NotificationUserTypeWhere, $notificationActionMainsWhere2: NotificationActionMainWhere, $parentOfNotificationActionWhere2: NotificationActionWhere, $emailTemplateMainsWhere2: EmailTemplateMainWhere, $parentOfEmailTemplateWhere2: EmailTemplateWhere, $mobileNotificationTemplateMainsWhere2: MobileNotificationTemplateMainWhere, $parentOfMobileNotificationTemplateWhere2: MobileNotificationTemplateWhere) @api(name: generalNotification) {
  notificationUserTypeMains(where: $where) {
    parentOfNotificationUserType(where: $parentOfNotificationUserTypeWhere2) {
      name
      code
    }
  }
  notificationActionMains(where: $notificationActionMainsWhere2) {
    parentOfNotificationAction(where: $parentOfNotificationActionWhere2) {
      code
      name
    }
  }
  emailTemplateMains(where: $emailTemplateMainsWhere2) {
    parentOfEmailTemplate(where: $parentOfEmailTemplateWhere2) {
      
      key
      name
    }
  }
  mobileNotificationTemplateMains(where: $mobileNotificationTemplateMainsWhere2) {
    parentOfMobileNotificationTemplate(where: $parentOfMobileNotificationTemplateWhere2) {
      
      key
      name
    }
  }
}


`


export const NOTIFICATION_NODES_ALL = gql`
query NotificationAllNodes($where: NotificationUserTypeMainWhere, $parentOfNotificationUserTypeWhere2: NotificationUserTypeWhere, $notificationActionMainsWhere2: NotificationActionMainWhere, $parentOfNotificationActionWhere2: NotificationActionWhere, $emailTemplateMainsWhere2: EmailTemplateMainWhere, $parentOfEmailTemplateWhere2: EmailTemplateWhere, $mobileNotificationTemplateMainsWhere2: MobileNotificationTemplateMainWhere, $parentOfMobileNotificationTemplateWhere2: MobileNotificationTemplateWhere) @api(name: generalNotification) {
  notificationUserTypeMains(where: $where) {
    parentOfNotificationUserType(where: $parentOfNotificationUserTypeWhere2) {
      name
      code
    }
  }
  notificationActionMains(where: $notificationActionMainsWhere2) {
    parentOfNotificationAction(where: $parentOfNotificationActionWhere2) {
      code
      name
    }
  }
  emailTemplateMains(where: $emailTemplateMainsWhere2) {
    parentOfEmailTemplate(where: $parentOfEmailTemplateWhere2) {
      
      key
      name
    }
  }
  mobileNotificationTemplateMains(where: $mobileNotificationTemplateMainsWhere2) {
    parentOfMobileNotificationTemplate(where: $parentOfMobileNotificationTemplateWhere2) {
      key
      name
    }
  }
}
`