export const ClassificationModuleSchema = `#graphql

interface ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}
interface ParentOfPropertiesForRootCauseIssueRequestType @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int createdAt: LocalDateTime! updatedAt: LocalDateTime!
}
interface ClassifiedByProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int
}

interface ClassificationUserRelationshipProperties @relationshipProperties { 
  isDeleted: Boolean  isCanceled: Boolean
  id:Int createdAt: LocalDateTime updatedAt: LocalDateTime  taskId:Int
}



 type ChangeReason  @mutation(operations: []) {
	 	id: Int @unique
	 	  labels: [String]
	 	canDelete: Boolean!
	 	canDisplay: Boolean!
	 	code: String!
	 	createdAt: LocalDateTime!
	 	isActive: Boolean!
	 	isDeleted: Boolean  isCanceled: Boolean!
	 	key: String!
	 	language: String!
	 	name: String!
	 	owner: String
	 	trId: String
	 	updatedAt: LocalDateTime!
		description: String
		tag: [String]
	
	 	parentOfEn: [ChangeReasonEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	     parentOfTr: [ChangeReasonTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 }
	
	 type ChangeReasonEn  @node(labels: ["ChangeReason_en"])  @mutation(operations: []) {
	 	id: Int @unique
	 	  labels: [String]
	 	canCopied: Boolean!
	 	canDelete: Boolean!
	 	isActive: Boolean!
	 	isDeleted: Boolean  isCanceled: Boolean!
	 	isRoot: Boolean!
	 	key: String!
	 	language: String!
	 	name: String!
	 	realm: String!
	
	 	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	  	rootsParentOf: [ChangeReason!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	 # 	taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
	  }
	
	 type ChangeReasonTr @node(labels: ["ChangeReason_tr"])  @mutation(operations: []) {
	 	id: Int @unique
	 	  labels: [String]
	 	canCopied: Boolean!
	 	canDelete: Boolean!
	 	isActive: Boolean!
	 	isDeleted: Boolean  isCanceled: Boolean!
	 	isRoot: Boolean!
	 	key: String!
	 	language: String!
	 	name: String!
	 	realm: String!
	
	 	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 	 rootsParentOf: [ChangeReason!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	 	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
	 }


type ChangeRisk @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [ChangeReasonEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [ChangeReasonTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type ChangeRiskEn @node(labels: ["ChangeRisk_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!

    mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [ChangeRisk!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")

}

type ChangeRiskTr @node(labels: ["ChangeRisk_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!

	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [ChangeRisk!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}

type ChangeType @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [ChangeTypeEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [ChangeTypeTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type ChangeTypeEn @node(labels: ["ChangeType_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [ChangeType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}

type ChangeTypeTr  @node(labels: ["ChangeType_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!


     mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootsParentOf: [ChangeType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}

type ChannelSource @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [ChannelSourceEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [ChannelSourceTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type ChannelSourceEn  @node(labels: ["ChannelSource_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootsParentOf: [ChannelSource!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}

type ChannelSourceTr  @node(labels: ["ChannelSource_tr"])  @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!

	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [ChannelSource!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}

type Hardware @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [HardwareEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [HardwareTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type HardwareEn @node(labels: ["Hardware_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
 	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
 	rootsParentOf: [Hardware!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
 }

type HardwareTr @node(labels: ["Hardware_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootsParentOf: [Hardware!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	#taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}
type Impact @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [ImpactEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [ImpactTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type ImpactEn @node(labels: ["Impact_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootsParentOf: [Impact!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}


type ImpactTr @node(labels: ["Impact_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
 	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
 	rootsParentOf: [Impact!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
 }
type InvestigationReason @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [InvestigationReasonEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [InvestigationReasonTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type InvestigationReasonEn @node(labels: ["InvestigationReason_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [InvestigationReason!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}


type InvestigationReasonTr  @node(labels: ["InvestigationReason_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [InvestigationReason!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}



type Priority  @node(labels: ["TaskPriority"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	# tasksPriority: [Task!]! @relationship(type: "PRIORITY", direction: IN, properties: "PriorityProperties")
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [PriorityEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [PriorityTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	description: String
		tag: [String]

	trustedPriority2(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: TaskPriority {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]-(m:TaskPriority {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)
	trustedPriority1(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: TaskPriority {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)
}



type PriorityEn  @node(labels: ["Priority_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")

	priorities: [Priority!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type PriorityTr  @node(labels: ["Priority_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")

	priorities: [Priority!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type RootCause @node(labels: ["RootCause"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [RootCauseEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [RootCauseTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	parentOfAr: [RootCauseAr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	upperRootCause: [RootCause!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
		tag: [String]

	trustedRootCause2(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: RootCause {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]-(m:RootCause {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)
	trustedRootCause1(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: RootCause {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)

    issueRequestTypes:[IssueRequestType!]! @relationship(type: "ISSUE_REQUEST_TYPE", direction: OUT, properties: "ParentOfPropertiesForRootCauseIssueRequestType")
    isHelpDeskRootCause: Boolean
}

type RootCauseEn  @node(labels: ["RootCause_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootCauses: [RootCause!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type RootCauseTr  @node(labels: ["RootCause_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootCauses: [RootCause!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type RootCauseAr  @node(labels: ["RootCause_ar"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootCauses: [RootCause!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type WorkOrderRootCause @node(labels: ["WorkOrderRootCause"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [WorkOrderRootCauseEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [WorkOrderRootCauseTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	upperRootCause: [WorkOrderRootCause!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
		tag: [String]

	trustedRootCause2(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: WorkOrderRootCause {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]-(m:WorkOrderRootCause {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)
	trustedRootCause1(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: WorkOrderRootCause {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)
}

type WorkOrderRootCauseEn  @node(labels: ["WorkOrderRootCause_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootCauses: [WorkOrderRootCause!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type WorkOrderRootCauseTr  @node(labels: ["WorkOrderRootCause_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootCauses: [WorkOrderRootCause!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}






type SupportRootCause @node(labels: ["SupportRootCause"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [SupportRootCauseEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SupportRootCauseTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	upperRootCause: [SupportRootCause!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
		tag: [String]

	trustedRootCause2(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: SupportRootCause {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]-(m:SupportRootCause {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)
	trustedRootCause1(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: SupportRootCause {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)
}

type SupportRootCauseEn  @node(labels: ["SupportRootCause_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootCauses: [SupportRootCause!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SupportRootCauseTr  @node(labels: ["SupportRootCause_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootCauses: [SupportRootCause!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type RequestType @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	#tasksRequestType: [Task!]! @relationship(type: "REQUESTTYPE", direction: IN, properties: "RequestTypeProperties")
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [RequestTypeEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [RequestTypeTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
		tag: [String]

	trustedRequestType2(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: RequestType {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]-(m:RequestType {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)

	trustedRequestType1(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: RequestType {isDeleted:false, isCanceled:false, code: this.code})
			    <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)	
}



type RequestTypeEn  @node(labels: ["RequestType_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
 	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
 	#rootsParentOf: [RequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")

    requestTypes: [RequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

 }

type RequestTypeTr @node(labels: ["RequestType_tr"])  @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 #rootsParentOf: [RequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
	requestTypes: [RequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type RequestedSubjectType @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [RequestedSubjectTypeEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [RequestedSubjectTypeTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    

    trustedRequestedSubjectType2(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: RequestedSubjectType {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]-(m:RequestedSubjectType {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)

	trustedRequestedSubjectType1(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: RequestedSubjectType {isDeleted:false, isCanceled:false, code: this.code})
			    <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)
}



type RequestedSubjectTypeEn  @node(labels: ["RequestedSubjectType_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	# rootsParentOf: [RequestedSubjectType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")

	requestedSubjectTypes: [RequestedSubjectType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type RequestedSubjectTypeTr @node(labels: ["RequestedSubjectType_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
 	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
 	#rootsParentOf: [RequestedSubjectType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")

     requestedSubjectTypes: [RequestedSubjectType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
 }
type ServiceDeskTeam @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [ServiceDeskTeamEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [ServiceDeskTeamTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
		tag: [String]
}

type ServiceDeskTeamEn @node(labels: ["ServiceDeskTeam_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
 	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
 	rootsParentOf: [ServiceDeskTeam!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
 }

type ServiceDeskTeamTr  @node(labels: ["ServiceDeskTeam_tr"])  @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
 	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	rootsParentOf: [ServiceDeskTeam!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}


type Software @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [SoftwareEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SoftwareTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type SoftwareEn  @node(labels: ["Software_en"])  @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!


	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [Software!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}

type SoftwareTr  @node(labels: ["Software_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [Software!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}	
type TaskClass @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [TaskClassEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [TaskClassTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type TaskClassEn @node(labels: ["TaskClass_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [TaskClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}

type TaskClassTr  @node(labels: ["TaskClass_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [TaskClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}

type TaskExecutionType @mutation(operations: []) {
	canDelete: Boolean!
	id: Int @unique
	  labels: [String]
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [TaskExecutionTypeEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [TaskExecutionTypeTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}


type TaskExecutionTypeEn  @node(labels: ["TaskExecutionType_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [TaskExecutionType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}


type TaskExecutionTypeTr @node(labels: ["TaskExecutionType_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 rootsParentOf: [TaskExecutionType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
}

type WoCategory @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	# faultsWocategory: [Task!]! @relationship(type: "WOCATEGORY", direction: IN, properties: "WoCategoryProperties")
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]

	parentOfEn: [WoCategoryEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [WoCategoryTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	trustedWoCategory2(realm: String!): [Int]
	@cypher(
		statement: """
		   match (n: WoCategory {isDeleted:false, isCanceled:false, code: this.code})
		   <-[:PARENT_OF*]-(m:WoCategory {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
		   -(k {isDeleted:false, isCanceled:false, realm: $realm})
		   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
	)

	trustedWoCategory1(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: WoCategory {isDeleted:false, isCanceled:false, code: this.code})
			    <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)
}


type WoCategoryEn @node(labels: ["WoCategory_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	#rootsParentOf: [WoCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")

	woCategories: [WoCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
type WoCategoryTr @node(labels: ["WoCategory_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	#rootsParentOf: [WoCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
	woCategories: [WoCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type WorkSpaceType @mutation(operations: []) {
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
	updatedAt: LocalDateTime
	description: String
		tag: [String]
	# workSpacesClassifiedBy: [WorkSpace!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")

	workSpaceTypesEnsParentOf: [WorkSpaceTypesEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	workSpaceTypesTrsParentOf: [WorkSpaceTypesTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	
}

type WorkSpaceTypesEn @node(labels: ["WorkSpaceTypes_en"]) @mutation(operations: []) {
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

	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	parentOfWorkSpaceTypes: [WorkSpaceType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type WorkSpaceTypesTr @node(labels: ["WorkSpaceTypes_tr"]) @mutation(operations: []) {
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

	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	parentOfWorkSpaceTypes: [WorkSpaceType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}




	type SupportWoCategory @mutation(operations: []) {
		id: Int @unique
	    labels: [String]
		canDelete: Boolean!
		canDisplay: Boolean!
		code: String!
		createdAt: LocalDateTime!
		# faultsWocategory: [Task!]! @relationship(type: "WOCATEGORY", direction: IN, properties: "WoCategoryProperties")
		isActive: Boolean!
		isDeleted: Boolean  isCanceled: Boolean!
		key: String!
		language: String!
		name: String!
		owner: String
		trId: String
		updatedAt: LocalDateTime!
		description: String
		tag: [String]
	
		parentOfEn: [SupportWoCategoryEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		parentOfTr: [SupportWoCategoryTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

		trustedSupportWoCategory2(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: SupportWoCategory {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]-(m:SupportWoCategory {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)

		trustedSupportWoCategory1(realm: String!): [Int]
			@cypher(
				statement: """
				   match (n: SupportWoCategory {isDeleted:false, isCanceled:false, code: this.code})
		            <-[:PARENT_OF*]
		           -(k {isDeleted:false, isCanceled:false, realm: $realm})
		           return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
			)
	}

	
	type SupportWoCategoryEn @node(labels: ["SupportWoCategory_en"]) @mutation(operations: []) {
		id: Int @unique
		  labels: [String]
		canCopied: Boolean!
		canDelete: Boolean!
		isActive: Boolean!
		isDeleted: Boolean  isCanceled: Boolean!
		isRoot: Boolean!
		key: String!
		language: String!
		name: String!
		realm: String!
		 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		 # taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
	
		#supportWoCategories: [SupportWoCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
		#rootsParentOf olarak suppot modülde tanımlı
	}



	type SupportWoCategoryTr @node(labels: ["SupportWoCategory_tr"]) @mutation(operations: []) {
		id: Int @unique
		  labels: [String]
		canCopied: Boolean!
		canDelete: Boolean!
		isActive: Boolean!
		isDeleted: Boolean  isCanceled: Boolean!
		isRoot: Boolean!
		key: String!
		language: String!
		name: String!
		realm: String!
		 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

		# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
		
		#supportWoCategories: [SupportWoCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
		#rootsParentOf olarak suppot modülde tanımlı
	}


	type SupportType @mutation(operations: []) {
		id: Int @unique
	    labels: [String]
		canDelete: Boolean!
		canDisplay: Boolean!
		code: String!
		createdAt: LocalDateTime!
		# faultsWocategory: [Task!]! @relationship(type: "WOCATEGORY", direction: IN, properties: "WoCategoryProperties")
		isActive: Boolean!
		isDeleted: Boolean  isCanceled: Boolean!
		key: String!
		language: String!
		name: String!
		owner: String
		trId: String
		updatedAt: LocalDateTime!
		description: String
		tag: [String]
	
		parentOfEn: [SupportTypeEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		parentOfTr: [SupportTypeTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

		trustedSupportType2(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: SupportType {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]-(m:SupportType {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)


		trustedSupportType1(realm: String!): [Int]
			@cypher(
				statement: """
				   match (n: SupportType {isDeleted:false, isCanceled:false, code: this.code})
		           <-[:PARENT_OF*]
		           -(k {isDeleted:false, isCanceled:false, realm: $realm})
		           return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
			)
	}


	type SupportTypeEn @node(labels: ["SupportType_en"]) @mutation(operations: []) {
		id: Int @unique
		  labels: [String]
		canCopied: Boolean!
		canDelete: Boolean!
		isActive: Boolean!
		isDeleted: Boolean  isCanceled: Boolean!
		isRoot: Boolean!
		key: String!
		language: String!
		name: String!
		realm: String!
		 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
	
		supportTypes: [SupportType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	}
	type SupportTypeTr  @node(labels: ["SupportType_tr"]) @mutation(operations: []) {
		id: Int @unique
		  labels: [String]
		canCopied: Boolean!
		canDelete: Boolean!
		isActive: Boolean!
		isDeleted: Boolean  isCanceled: Boolean!
		isRoot: Boolean!
		key: String!
		language: String!
		name: String!
		realm: String!
		 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

		# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
		
		supportTypes: [SupportType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	}

	# enum IssueRequestTypeCategory {
    
	# 	TECHNICAL
	# 	SUPPORT
	# 	OPERATIONAL
    # }

	type IssueRequestType @mutation(operations: []) {
		id: Int @unique
	    labels: [String]
		canDelete: Boolean!
		canDisplay: Boolean!
		code: String!
		createdAt: LocalDateTime!
		# faultsWocategory: [Task!]! @relationship(type: "WOCATEGORY", direction: IN, properties: "WoCategoryProperties")
		isActive: Boolean!
		isDeleted: Boolean  isCanceled: Boolean!
		key: String!
		language: String!
		name: String!
		owner: String
		trId: String
		updatedAt: LocalDateTime!
		description: String
		tag: [String]
		featureList: [String]
	     
		parentOfAr: [IssueRequestTypeAr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties") 
		parentOfEn: [IssueRequestTypeEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		parentOfTr: [IssueRequestTypeTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

		parentOfIssueRequestType: [IssueRequestType!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

		trustedIssueRequestType2(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: IssueRequestType {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]-(m:IssueRequestType {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)

        trustedIssueRequestType1(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: IssueRequestType {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)


       
		

		serviceCorrectionCoefficient: String
		category: String

		rootCauses:[RootCause!]! @relationship(type: "ISSUE_REQUEST_TYPE", direction: IN, properties: "ParentOfPropertiesForRootCauseIssueRequestType")

		recursiveParentsOfIssueRequestType: [IssueRequestType]
		@cypher(
			statement: """
			  match(n:IssueRequestType)-[:PARENT_OF*]->(m:IssueRequestType {code:this.code , language:this.language})
			   return n as parentIssueRequestTypes""",columnName: "parentIssueRequestTypes"
		)



        rootParentsOfIssueRequestType: [IssueRequestType]
		 @cypher(
			statement: """
			MATCH p = (n:IssueRequestType)-[:PARENT_OF*]->(m:IssueRequestType {code: this.code, language: this.language})
			RETURN n AS parentIssueRequestType
			ORDER BY length(p) DESC
			LIMIT 1 """, columnName: "parentIssueRequestType"
        )



		proposalName:  [IssueRequestType!]! @relationship(type: "REPLACED_WITH", direction: OUT, properties: "ParentOfPropertiesForRootCauseIssueRequestType")
        addedByToTask:  [UserVirtualWorkSpace!]! @relationship(type: "ADDED_BY", direction: OUT, properties: "ClassificationUserRelationshipProperties")
	}

	
	
	type IssueRequestTypeAr @node(labels: ["IssueRequestType_ar"]) @mutation(operations: []) {
		id: Int @unique
		  labels: [String]
		canCopied: Boolean!
		canDelete: Boolean!
		isActive: Boolean!
		isDeleted: Boolean  isCanceled: Boolean!
		isRoot: Boolean!
		key: String!
		language: String!
		name: String!
		realm: String!
		 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

		# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
	
		issueRequestTypes: [IssueRequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

		otherSystemUpdate: [OtherSystemYys!]! @relationship(type: "OTHER_SYSTEM_UPDATE", direction: OUT, properties: "ParentOfProperties")

		
	}
	type IssueRequestTypeTr @node(labels: ["IssueRequestType_tr"])  @mutation(operations: []) {
		id: Int @unique
		  labels: [String]
		canCopied: Boolean!
		canDelete: Boolean!
		isActive: Boolean!
		isDeleted: Boolean  isCanceled: Boolean!
		isRoot: Boolean!
		key: String!
		language: String!
		name: String!
		realm: String!
		 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

		# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
		
		issueRequestTypes: [IssueRequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
		otherSystemUpdate: [OtherSystemYys!]! @relationship(type: "OTHER_SYSTEM_UPDATE", direction: OUT, properties: "ParentOfProperties")

		
		

	}

	type IssueRequestTypeEn @node(labels: ["IssueRequestType_en"]) @mutation(operations: []) {
		id: Int @unique
		  labels: [String]
		canCopied: Boolean!
		canDelete: Boolean!
		isActive: Boolean!
		isDeleted: Boolean  isCanceled: Boolean!
		isRoot: Boolean!
		key: String!
		language: String!
		name: String!
		realm: String!
		 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

		# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
	
		issueRequestTypes: [IssueRequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
		otherSystemUpdate: [OtherSystemYys!]! @relationship(type: "OTHER_SYSTEM_UPDATE", direction: OUT, properties: "ParentOfProperties")

		
	}




	
type AdditionalSupportRequestType @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
		tag: [String]
    featureList: [String]

	parentOfEn: [AdditionalSupportRequestTypeEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [AdditionalSupportRequestTypeTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	trustedAdditionalSupportRequestType2(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: AdditionalSupportRequestType {isDeleted:false, isCanceled:false, code: this.code})
			   <-[:PARENT_OF*]-(m:AdditionalSupportRequestType {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)

	trustedAdditionalSupportRequestType1(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: AdditionalSupportRequestType {isDeleted:false, isCanceled:false, code: this.code})
			    <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)	
}



type AdditionalSupportRequestTypeEn  @node(labels: ["AdditionalSupportRequestType_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
 	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
 	#rootsParentOf: [RequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
# 	taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")

    additionalSupportRequestTypes: [AdditionalSupportRequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")

 }

type AdditionalSupportRequestTypeTr @node(labels: ["AdditionalSupportRequestType_tr"])  @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	 #rootsParentOf: [RequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	# taskTypePropertiesClassifiedBy: [TaskTypeProperty!]! @relationship(type: "CLASSIFIED_BY", direction: IN, properties: "ClassifiedByProperties")
	additionalSupportRequestTypes: [AdditionalSupportRequestType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAType  @node(labels: ["SLAType","Penalty"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [SLATypeEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SLATypeTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
	tag: [String]
}

type SLATypeEn  @node(labels: ["SLAType_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	slaTypes: [SLAType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLATypeTr  @node(labels: ["SLAType_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	slaTypes: [SLAType!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAImportanceLevel  @node(labels: ["SLAImportanceLevel","Penalty"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [SLAImportanceLevelEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SLAImportanceLevelTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
	tag: [String]
}

type SLAImportanceLevelEn  @node(labels: ["SLAImportanceLevel_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	importanceLevels: [SLAImportanceLevel!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAImportanceLevelTr  @node(labels: ["ImportanceLevel_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	importanceLevels: [SLAImportanceLevel!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAHYSClass  @node(labels: ["SLAHYSClass","Penalty"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [SLAHYSClassEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SLAHYSClassTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
	tag: [String]
}

type SLAHYSClassEn  @node(labels: ["SLAHYSClass_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	hysClasses: [SLAHYSClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAHYSClassTr  @node(labels: ["SLAHYSClass_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	hysClasses: [SLAHYSClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAHDSClass  @node(labels: ["SLAHDSClass","Penalty"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [SLAHDSClassEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SLAHDSClassTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
	tag: [String]
}

type SLAHDSClassEn  @node(labels: ["SLAHDSClass_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	hdsClasses: [SLAHDSClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAHDSClassTr  @node(labels: ["SLAHDSClass_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	hdsClasses: [SLAHDSClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAHEClass  @node(labels: ["SLAHEClass","Penalty"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [SLAHEClassEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SLAHEClassTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
	tag: [String]
}

type SLAHEClassEn  @node(labels: ["SLAHEClass_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	heClasses: [SLAHEClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAHEClassTr  @node(labels: ["SLAHEClass_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	heClasses: [SLAHEClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type AreaClass  @node(labels: ["AreaClass","Penalty"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [AreaClassEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [AreaClassTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
	tag: [String]
}

type AreaClassEn  @node(labels: ["AreaClass_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	areaClasses: [AreaClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type AreaClassTr  @node(labels: ["AreaClass_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	areaClasses: [AreaClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAKEClass  @node(labels: ["SLAKEClass","Penalty"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [SLAKEClassEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SLAKEClassTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
	tag: [String]
}

type SLAKEClassEn  @node(labels: ["SLAHEClass_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	keClasses: [SLAKEClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAKEClassTr  @node(labels: ["SLAHEClass_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	keClasses: [SLAKEClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAKYSClass  @node(labels: ["SLAKYSClass","Penalty"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [SLAKYSClassEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SLAKYSClassTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
	tag: [String]
}

type SLAKYSClassEn  @node(labels: ["SLAKYSClass_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	kysClasses: [SLAHYSClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAKYSClassTr  @node(labels: ["SLAKYSClass_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	kysClasses: [SLAHYSClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAKDSClass  @node(labels: ["SLAKDSClass","Penalty"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	parentOfEn: [SLAKDSClassEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [SLAKDSClassTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	description: String
	tag: [String]
}

type SLAKDSClassEn  @node(labels: ["SLAKDSClass_en"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	kdsClasses: [SLAKDSClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type SLAKDSClassTr  @node(labels: ["SLAKDSClass_tr"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	kdsClasses: [SLAKDSClass!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type Penalty  @node(labels: ["Penalty"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  
	isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	owner: String
	trId: String
	updatedAt: LocalDateTime!
	description: String
	tag: [String]

	classType: String
	errorScore: String
	penaltyRate: String
	slaType: String
}

type MaterialRequestCategory @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	code: String!
	createdAt: LocalDateTime!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	key: String!
	language: String!
	name: String!
	trId: String
	updatedAt: LocalDateTime!
	description: String
	tag: [String]

	parentOfEn: [MaterialRequestCategoryEn!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    parentOfTr: [MaterialRequestCategoryTr!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	MaterialRequestCategory2(realm: String!): [Int]
	@cypher(
		statement: """
		   match (n: MaterialRequestCategory {isDeleted:false, isCanceled:false, code: this.code})
		   <-[:PARENT_OF*]-(m:MaterialRequestCategory {isDeleted:false, isCanceled:false}) <-[:PARENT_OF*]
		   -(k {isDeleted:false, isCanceled:false, realm: $realm})
		   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
	)

	trustedMaterialRequestCategory1(realm: String!): [Int]
		@cypher(
			statement: """
			   match (n: MaterialRequestCategory {isDeleted:false, isCanceled:false, code: this.code})
			    <-[:PARENT_OF*]
			   -(k {isDeleted:false, isCanceled:false, realm: $realm})
			   return DISTINCT(id(n)) as trustedNodes""",columnName: "trustedNodes"
		)
}


type MaterialRequestCategoryEn @node(labels: ["MaterialRequestCategory_en"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	

	materialRequestCategories: [MaterialRequestCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}
type MaterialRequestCategoryTr @node(labels: ["MaterialRequestCategory_tr"]) @mutation(operations: []) {
	id: Int @unique
	  labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	isRoot: Boolean!
	key: String!
	language: String!
	name: String!
	realm: String!
	 mainRootsParentOf: [Classification!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	
	materialRequestCategories: [MaterialRequestCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

 `;

export default ClassificationModuleSchema;
