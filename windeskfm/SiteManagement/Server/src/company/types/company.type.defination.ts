import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type Company @node(labels: ["Company"]) {
    ${commonProps}
    VKN_TCKN: String
    commercialTitle: String
    businessAddress: String
    taxOffice: String
    mersisNumber: String
    chamberRegistrationNumber: String
    tradeRegistryNumber: String
    companyType: String
    phone: String
    email: String
    Document: [Document!]! @relationship(type: "PARENT_OF", direction: OUT)
    BankAccount: [BankAccount!]! @relationship(type: "PARENT_OF", direction: OUT)
    CompanyContactPerson: [CompanyContactPerson!]! @relationship(type: "PARENT_OF", direction: OUT)
}
type CompanyContactPerson @node(labels: ["CompanyContactPerson"]) {
    ${commonProps}
    jobTitle: String
    firstName: String
    lastName: String
    email: String
    phone: String
    Company: [Company!]! @relationship(type: "PARENT_OF", direction: IN)
}


`;
