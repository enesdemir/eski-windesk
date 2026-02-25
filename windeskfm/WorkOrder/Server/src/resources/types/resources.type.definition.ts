import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const ResourcesModuleSchema = `#graphql

interface RequestTypeByProperties @relationshipProperties { 
  isDeleted: Boolean
  isCanceled: Boolean
  id:Int
}
interface HasStructureProperties @relationshipProperties {
	createdAt: LocalDateTime!
	isDeleted: Boolean  isCanceled: Boolean!
	trId: String!
}

interface HasStructureProperties @relationshipProperties {
  createdAt: LocalDateTime!
  isDeleted: Boolean  isCanceled: Boolean!
  trId: String!
}

interface HasStructureProperties @relationshipProperties {
	createdAt: LocalDateTime!
	isDeleted: Boolean  isCanceled: Boolean!
	trId: String!
}


type WorkSpaceEnvironment @node(labels: ["Resources"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	isCanceled: Boolean
  isDeleted: Boolean
	requestTypeBy: [IssueRequestType!]! @relationship(type: "REQUEST_TYPE_BY", direction: OUT, properties: "RequestTypeByProperties")
  parentWorkSpace: WorkSpace @relationship(type: "WORKSPACE", direction: IN,  properties: "RequestTypeByProperties")
	FacilityStructure: [FacilityStructure!]! @relationship(type: "HAS_STRUCTURE", direction: OUT, properties: "HasStructureProperties")
}
 `;

export default ResourcesModuleSchema;
