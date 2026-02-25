// import ClassificationModuleSchema from 'src/classification/types/classification.type.definition';
//import Classif
// icationModuleSchema from 'src/classification/types/classification.type.definition';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
// import TaskModuleSchema from 'src/task/types/task.type.definition';
// import WorkFlowModuleSchema from 'src/workflow/types/workFlow.type.definition';
// import WorkSpaceModuleSchema from 'src/workspace/types/workSpace.type.definition';
export const OrganizationModuleSchema = `#graphql

interface ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
# interface CreatedByProperties @relationshipProperties { 
#   isDeleted: Boolean  isCanceled: Boolean
#   id:Int
# }
type WorkOrderRoot @node(labels : ["Root"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	name: String!
	owner: String!
	parentOfClassifications: [Classification!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfCronJobs: [CronJobMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfDecisionModelNotations: [DecisionModelNotationMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFeatures: [FeatureMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfProjectTypes: [ProjectTypeMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfTaskTypes: [TaskTypeMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfWorkFlows: [WorkFlowMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfWorkSpaces: [WorkSpaceMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfUserMain: [UserMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	
	realm: String!
	tag: [String]!
	updatedAt: LocalDateTime!
}

type WorkOrderClassificationQuery @mutation(operations: []) {
	code: String
	name: String	
	key: String

	 issueRequestTypeFirstLevels_en: [WorkOrderClassificationQuery]
		@cypher(
			statement: """
			   match (n: IssueRequestType_en {isDeleted:false, isCanceled:false})
			   -[:PARENT_OF {isDeleted:false, isCanceled:false}] 

			   ->(k:IssueRequestType {isDeleted:false, isCanceled:false})
			   return k as issueRequestTypes""",columnName: "issueRequestTypes"
		)
	 issueRequestTypeFirstLevels_tr: [WorkOrderClassificationQuery]
		@cypher(
			statement: """
			   match (n: IssueRequestType_tr {isDeleted:false, isCanceled:false})
			   -[:PARENT_OF {isDeleted:false, isCanceled:false}]
			   ->(k:IssueRequestType {isDeleted:false, isCanceled:false})
			   return k as issueRequestTypes""",columnName: "issueRequestTypes"
		)
		   
	issueRequestTypeFirstLevels_ar: [WorkOrderClassificationQuery]
		@cypher(
			statement: """
			   match (n: IssueRequestType_ar {isDeleted:false, isCanceled:false})
			   -[:PARENT_OF {isDeleted:false, isCanceled:false}]
			   ->(k:IssueRequestType {isDeleted:false, isCanceled:false})
			   return k as issueRequestTypes""",columnName: "issueRequestTypes"
		)
	issueRequestTypeFirstLevel(key: String!): [WorkOrderClassificationQuery]
		@cypher(
			statement: """
			   MATCH (root:IssueRequestType {isDeleted:false, isCanceled:false})
				WHERE NOT (root)<-[:PARENT_OF {isDeleted:false, isCanceled:false}]-(:IssueRequestType)
				WITH root
				MATCH path = (root)-[:PARENT_OF* {isDeleted:false, isCanceled:false}]->
				(child:IssueRequestType {isDeleted:false, isCanceled:false}) where child.key = $key
				RETURN root AS topParent""",columnName: "topParent"
				)
}
	


type Classification @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String!
	code: String #aşağıdaki cypher query leri sorgulamak için eklendi 
	owner: String
	# parentOfWorkSpaceTypesEns: [WorkSpaceTypes_en!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# parentOfWorkSpaceTypesTrs: [WorkSpaceTypes_tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: LocalDateTime
	
	priorityTr: [PriorityTr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	priorityEn: [PriorityEn!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

	requestTypeTr: [RequestTypeTr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	requestTypeEn: [RequestTypeEn!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

	requestSubjectTypeTr: [RequestedSubjectTypeTr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	requestSubjectTypeEn: [RequestedSubjectTypeEn!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

	woCategoryTr: [WoCategoryTr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	woCategoryEn: [WoCategoryEn!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

	supportWoCategoryTr: [SupportWoCategoryTr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	supportWoCategoryEn: [SupportWoCategoryEn!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

	supportTypeTr: [SupportTypeTr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	supportTypeEn: [SupportTypeEn!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

    issueRequestTypeTr: [IssueRequestTypeTr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	issueRequestTypeEn: [IssueRequestTypeEn!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	issueRequestTypeAr: [IssueRequestTypeAr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

	materialRequestCategoryTr: [MaterialRequestCategoryTr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	materialRequestCategoryEn: [MaterialRequestCategoryEn!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

	

}
type CronJobMain  @node(labels : ["CronJobs"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	owner: String
	realm: String
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: LocalDateTime
}
type DecisionModelNotationMain  @node(labels : ["DecisionModelNotations"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	owner: String
	realm: String!
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: LocalDateTime
}
type MaintenanceMainNode  @node(labels : ["MaintenanceMains"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	realm: String!
	name: String
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 MaintenanceMain: [MaintenanceMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
type WorkFlowMain  @node(labels : ["WorkFlows"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String!
	owner: String
	parentOfWorkFlows: [WorkSpaceWorkFlow!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: LocalDateTime
} 
type WorkFlow   @mutation(operations: []) {
	id: Int @unique
	labels: [String]
}
type State   @mutation(operations: []) {
	id: Int @unique
	labels: [String]
}
	
type WorkSpaceMain @node(labels: ["WorkSpaces"]) @mutation(operations: []) {
    id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: LocalDateTime!
	createdBy: String!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	name: String!
	owner: String
	realm: String!
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	parentOfWorkSpaces: [WorkSpace!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: LocalDateTime
}
type ${Neo4jLabelEnum.TASK_TYPE_MAIN}  @node(labels: ["TaskTypes"])  { 
	id: Int @unique
	  labels: [String]
    name: String
	canDelete: Boolean
    realm: String
    isActive: Boolean
    isDeleted: Boolean  isCanceled: Boolean
	key: String
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	childsTr: [TaskTypeTr!]!  @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	childsEn: [TaskTypeEn!]!  @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
   }

   
   
type FeatureMain @node(labels: ["Features"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String!
	owner: String
	# parentOfFeatures: [Feature!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: LocalDateTime
}
type RegulationMain @node(labels: ["Regulations"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String!
	owner: String
	# parentOfRegulations: [Regulation!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: LocalDateTime
}
type ${Neo4jLabelEnum.CHECKLISTS}  @node(labels : ["CheckListMain"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	isDeleted: Boolean  isCanceled: Boolean!
	name: String!
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	parentOfCheckList: [CheckList!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}

type CheckItemsMain  @node(labels : ["CheckItemMain"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	isDeleted: Boolean  isCanceled: Boolean!
	name: String!
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	CheckItems: [CheckItem!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
 }
 type SchedulesNodes @node(labels: ["Schedules"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	isDeleted: Boolean  isCanceled: Boolean
	realm: String
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}	

type UserMain @node(labels: ["Users"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String!
	owner: String
	realm: String!
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: LocalDateTime


	childs: [UserVirtualWorkSpace!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfUsers: [UserVirtualWorkSpaceForQuery!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
type LanguageMain @node(labels: ["Languages"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String!
	parentOfTr: [Tr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfEn: [En!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfAr: [Ar!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

	languages: [Language!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}
type Language @node(labels: ["Lang"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	isActive: Boolean
	isDeleted: Boolean 
	isCanceled: Boolean!
	key: String
	name: String!
	realm: String!
}

type Tr @node(labels: ["Tr","Lang"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	isActive: Boolean
	isDeleted: Boolean 
	isCanceled: Boolean!
	key: String
	name: String!
	realm: String!
}
type En @node(labels: ["En","Lang"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	isActive: Boolean
	isDeleted: Boolean 
	isCanceled: Boolean!
	key: String
	name: String!
	realm: String!
}
type Ar @node(labels: ["Ar","Lang"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	isActive: Boolean
	isDeleted: Boolean 
	isCanceled: Boolean!
	key: String
	name: String!
	realm: String!
}
 


type ProjectTypeMain @node(labels: ["ProjectTypes"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	name: String!
	owner: String
	realm: String!
	
	tag: [String]
	updatedAt: LocalDateTime

	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	projectTypesEnsParentOf: [ProjectTypesEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	projectTypesTrsParentOf: [ProjectTypesTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}


type ProjectTypesEn  @node(labels: ["ProjectTypes_en"]) @mutation(operations: []) {
    id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [ProjectTypeMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	parentOfProjectTypes: [ProjectType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type ProjectTypesTr @node(labels: ["ProjectTypes_tr"]) @mutation(operations: []) {
    id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String
	language: String!
	name: String!
	realm: String!

	mainRootsParentOf: [ProjectTypeMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	parentOfProjectTypes: [ProjectType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
type ProjectType @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String
	language: String!
	name: String!
	# workSpacesClassifiedBy: [WorkSpace!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")

	projectTypesEnsParentOf: [ProjectTypesEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	projectTypesTrsParentOf: [ProjectTypesTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	
}	
type SlaMain  @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	name: String!
	owner: String
	parentOfSlas: [Sla!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	rootsParentOf: [WorkOrderRoot!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: LocalDateTime!
}

type Ids @mutation(operations: []) {
	name: String
	id: Int
    name1: String
	id1: [Int]
	name2: String
	id2: [Int]
	totalCount: Float
	labels: [String]

	taskState: [Id1Id2]
}

type Id1Id2 @mutation(operations: []) {
	id1: Int
	id2: Int
}

type TaskStateGroup @mutation(operations: []) {
	taskId: Int
	stateId: Int
	groupId:Int
}

type WareHouseMain  @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean
	isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	tag: [String]
	realm: String!
	updatedAt: LocalDateTime

	childs: [WareHouse!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}




type ContactMain  @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean
	isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	tag: [String]
	realm: String!
	updatedAt: LocalDateTime

	childs: [Contact!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}


type FacilityStructureMain  @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean
	isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	tag: [String]
	realm: String!
	updatedAt: LocalDateTime

	childs: [FacilityStructureVirtualTask!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
type AssetMain  @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean
	isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	tag: [String]
	realm: String!
	updatedAt: LocalDateTime
	spareMain: [SpareMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	resourceMain: [ResourceMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	componetMain: [ComponentMain!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
type SpareMain  @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean
	isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	tag: [String]
	realm: String!
	updatedAt: LocalDateTime
	assetMain: [AssetMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	childs: [Spare!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
type ResourceMain  @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean
	isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	tag: [String]
	realm: String!
	updatedAt: LocalDateTime
	assetMain: [AssetMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	childs: [Resource!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
type ComponentMain  @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean
	isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	tag: [String]
	realm: String!
	updatedAt: LocalDateTime
	assetMain: [AssetMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	childs: [ComponentVirtualTask!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SiemensMain  @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean
	isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	tag: [String]
	realm: String!
	updatedAt: LocalDateTime

	childs: [OtherSystemInfo!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type YysMain  @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: LocalDateTime
	createdBy: String
	isActive: Boolean
	isDeleted: Boolean
	isCanceled: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	tag: [String]
	realm: String!
	updatedAt: LocalDateTime

	childs: [OtherSystemInfo!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
 `;

export default OrganizationModuleSchema;
