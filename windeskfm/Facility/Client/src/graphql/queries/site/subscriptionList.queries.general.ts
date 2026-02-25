import gql from "graphql-tag";

export const GET_SUBSCRIPTION_LIST = gql`
  query SiteSubscriptions($where: SiteSubscriptionWhere) @api(name: generalSite) {
    siteSubscriptions(where: $where) {
      uid
      isDeleted
      createdAt
      updatedAt
      trId
      realm
      type
      institution
      subscriptionOwner
      block
      description
      operationNumber
      customerNumber
      contractNumber
      installationNumber
      invoiceNumber
      subscriberNumber
      subscriptionStartDate
      subscriptionEndDate
      automaticPaymentBankAccount
      Document {
        fileName
        name
        type
        uid
        url
        description
      }
      VirtualBuilding {
        referenceId
      }
    }
  }
`;
