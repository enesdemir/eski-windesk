import commonProps from '../../common/types/common.props.definition';
export default `#graphql

type Person @node(labels: ["Person"]) {
    ${commonProps}
    TCKN: String
    firstName: String
    lastName: String
    phone: String
    email: String
    personType: String
    emergencyContactFirstName: String
    emergencyContactLastName: String
    emergencyContactRelation: String
    emergencyContactProfession: String
    emergencyContactPhone: String
    residentialAddress: String
    notificationAddress: String
    province: String
    district: String
    gender: String
    placeOfBirth: String
    dateOfBirth: LocalDateTime
    bloodType: String
    IBAN: String
    education: String
    profession: String
    passportNo: String
    period: Period @relationship(type: "PARENT_OF", direction: IN)
    user: VirtualUser @relationship(type: "HAS", direction: OUT)
}

type VirtualUser @node(labels: ["User","Virtual"]) @mutation(operations: []) {
    ${commonProps}
    userUid: String
    userReferenceId: String
    TCKN: String
    firstName: String
    lastName: String
    phone: String
    email: String
    person: Person @relationship(type: "HAS", direction: IN)

}

`;
