import gql from "graphql-tag";

export const EMAIL_TEMPLATE=gql`
query EmailTemplates($where: EmailTemplateMainWhere, $parentOfEmailTemplateWhere2: EmailTemplateWhere) @api(name: generalNotification) {
  emailTemplateMains(where: $where) {
    name
    parentOfEmailTemplate(where: $parentOfEmailTemplateWhere2) {
      name
      templateJson
      id
      key
    }
  }
}
`