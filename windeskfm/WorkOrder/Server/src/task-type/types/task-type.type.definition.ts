import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const TaskTypeModuleSchema = `#graphql
 type ${Neo4jLabelEnum.TASK_TYPE} @mutation(operations: []) {
     id: Int @unique
     canDelete: Boolean
     canDisplay: Boolean
     code: String
     createdAt: LocalDateTime
     isActive: Boolean
     isCanceled: Boolean
     isDeleted: Boolean  
     key: String
     language: String
     name: String
     owner: String
     trId: String
     type: String
     updatedAt: LocalDateTime
     updatedAtDate: String
     #parentOfTaskTypeProperty: [TaskTypeProperty!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
 }

type ${Neo4jLabelEnum.TASK_TYPE_PROPERTY} @mutation(operations: []) {
    id: Int @unique
    canDelete: Boolean
    canDisplay: Boolean
    createdAt: LocalDateTime
    createdAtDate: String
    isActive: Boolean
    isCanceled: Boolean
    isDeleted: Boolean
    key: String
    language: String
    name: String
    nodePropArray: [String]
    owner: String
    relNodeLabel: String
    relParentNodeLabel: String
    relatedNode: [String]
    trId: String
    type: String
    uniqueRel: Boolean
    updatedAt: LocalDateTime
    updatedAtDate: String
    variableName: String
    #childOfTaskType: [TaskType!]! @relationship(type: "PARENT_OF", direction:IN, properties: "ParentOfProperties")
}
`;
