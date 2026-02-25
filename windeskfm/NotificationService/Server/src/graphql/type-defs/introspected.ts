import GraphQLJSON, { GraphQLJSONObject } from 'graphql-type-json';
import commonTypeDefinition from 'src/common/types/common.type.definition';
import EmailTemplateModuleSchema from 'src/email-template/types/email-template.type.definition';
import MobileNotificationTemplateModuleSchema from 'src/mobile-notification-template/types/mobile-notification-template.type.definition';
import NotificationSchema from 'src/notification/types/notification.type.definition';

export default `#graphql
scalar JSON
type JWT @jwt {
    roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
}

# REGISTER TYPES
${commonTypeDefinition}
${EmailTemplateModuleSchema}
${MobileNotificationTemplateModuleSchema}
${NotificationSchema}


type NotificationActionMain @node(labels:["NotificationActions"]) {
    id: Int @unique
    canDelete: Boolean
    canDisplay: Boolean
    createdAt: DateTime
    isActive: Boolean
    isDeleted: Boolean
    key: String
    labels: [String!]
    name: String
    realm: String
    tag:[String!]
    updatedAt: DateTime
    parentOfNotificationAction:[NotificationAction!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type NotificationUserTypeMain @node(labels:["NotificationUserTypes"]) {
    id: Int @unique
    canDelete: Boolean
    canDisplay: Boolean
    createdAt: DateTime
    isActive: Boolean
    isDeleted: Boolean
    key: String
    labels: [String!]
    name: String
    realm: String
    tag:[String!]
    updatedAt: DateTime
    parentOfNotificationUserType:[NotificationUserType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type NotificationAction {
    id: Int @unique
    labels: [String!]
    canDelete: Boolean
    canDisplay: Boolean
    className: String
    createdAt: DateTime
    isActive: Boolean
    isDeleted: Boolean
    key: String
    code: String
    name: String
    language: String
    updatedAt: DateTime
    notificationActionMain: [NotificationActionMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type NotificationUserType {
    id: Int @unique
    labels: [String!]
    canDelete: Boolean
    canDisplay: Boolean
    className: String
    createdAt: DateTime
    isActive: Boolean
    isDeleted: Boolean
    key: String
    code: String
    name: String
    language: String
    updatedAt: DateTime
    notificationUserTypeMain: [NotificationUserTypeMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

`;
