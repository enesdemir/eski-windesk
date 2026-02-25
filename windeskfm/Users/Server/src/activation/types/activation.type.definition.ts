export default `#graphql

	type ActivationKeyProperties @relationshipProperties {
		isDeleted: Boolean!
		updatedAt: DateTime
	}

type ActivationKey @node(labels: ["ActivationKey"]) {
    uid: ID
    isDeleted: Boolean
    createdAt: DateTime
    updatedAt: DateTime
    hash: String! @unique
    customer: String!
    customerStage: String!
    expiresAt: DateTime!
    isUsed: Boolean! @default(value: false)
    phoneNumber: String!
    user: [User!]! @relationship(type: "HAS_ACTIVATION_KEY", direction: IN,properties:"ActivationKeyProperties")
}

type User @node(labels: ["User"]) {
    id: Int
    uid: ID @id @unique
    labels: [String]
    canDelete: Boolean!
    canDisplay: Boolean!
    createdAt: DateTime!
    email: String
    firstName: String!
    isActive: Boolean!
    isDeleted: Boolean!
    key: String!
    lastName: String!
    referenceId: String!
    isSystemUser: Boolean
    activationKeys: [ActivationKey!]! @relationship(type: "HAS_ACTIVATION_KEY", direction: OUT, properties:"ActivationKeyProperties")
}

`;
