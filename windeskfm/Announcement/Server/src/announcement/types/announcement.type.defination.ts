import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import relationship from '../../graphql/type-defs/RelationShips';

export const AnnouncementModuleSchema = `#graphql

interface DocumentProperties @relationshipProperties{
	isDeleted: Boolean
	isCanceled: Boolean
}

interface ImageProperties @relationshipProperties{
	isDeleted: Boolean
	isCanceled: Boolean
}

type ${Neo4jLabelEnum.ANNOUNCEMENT} {
	id: Int @unique
	labels: [String!]
	title: String
  	description:String
  	startDate: DateTime
  	endDate: DateTime
	announcementMain: [AnnouncementMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "AnnouncementParentOfProperties")
	announcementIntegration: [AnnouncementIntegration!]! @relationship(type: "HAS_INTEGRATION", direction: OUT, properties: "AnnouncementParentOfProperties")
	externalNode: Boolean
   isActive: Boolean
   trId: String
   createdAt: DateTime
   isDeleted: Boolean
   isCanceled: Boolean
   canDelete: Boolean
   tag: [String]
   key: String
  updatedAt: DateTime
  canDisplay: Boolean
  announcementStatus:String
  transactionId: String
  documents: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "DocumentProperties")
  images: [Image!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "ImageProperties")
}


type ${Neo4jLabelEnum.ANNOUNCEMENT_MAIN} @mutation(operations: []) {
	id: Int @unique
	isDeleted: Boolean!
	realm: String!
	labels: [String!]!
	announcement: [Announcement!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "AnnouncementParentOfProperties")
}

type ${Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON_MAIN} @mutation(operations: []) {
	id: Int @unique
	isDeleted: Boolean!
	realm: String!
	labels: [String!]
	announcementIntegration: [AnnouncementIntegration!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "AnnouncementParentOfProperties")
}


type ${Neo4jLabelEnum.ANNOUNCEMENT_INTEGRATİON} @mutation(operations: []) {
	id: Int @unique
	isDeleted: Boolean!
	labels: [String!]
	isActive: Boolean
	description:String
   trId: String
   createdAt: DateTime
   canDelete: Boolean
   tag: [String]
   key: String
   type:String
   updatedAt: String
   canDisplay: Boolean
   createAnnouncementWintegrationUrl:String!
   updateAnnouncementWintegrationUrl:String!
	announcementIntegrationMain: [AnnouncementIntegrationMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "AnnouncementParentOfProperties")
	announcement: [Announcement!]! @relationship(type: "HAS_INTEGRATION", direction: IN, properties: "AnnouncementParentOfProperties")
	transactionId: String
}

type ${Neo4jLabelEnum.DOCUMENT} {
	id: Int @unique
	labels: [String!]
	name: String
	url: String
	createdAt: DateTime
	isDeleted: Boolean
	isCanceled: Boolean
}

type ${Neo4jLabelEnum.IMAGE} {
	id: Int @unique
	labels: [String!]
	name: String
	url: String
	createdAt: DateTime
	isDeleted: Boolean
	isCanceled: Boolean
}


`;

export const dependencies = `#graphql

`;

export default `#graphql
${relationship}

${AnnouncementModuleSchema}

${dependencies}
`;
