export const CommonModuleSchema =  `#graphql
interface DeliveredSpareOfProps @relationshipProperties {
	id: Int
	amount:Float
	hasApproved: Boolean
	isCanceled:Boolean
	isDeleted:Boolean
	wareHouseId: String!
  }
   
interface DeliveredResourcesOfProps @relationshipProperties {
	id: Int
	amount:Float
	hasApproved: Boolean
	isCanceled:Boolean
	isDeleted:Boolean
	wareHouseId: String!
}

interface RequestedSpareOfProps @relationshipProperties {
	amount:Float
	isDeleted: Boolean
	isCanceled: Boolean
}
interface RequestedResourcesOfProps @relationshipProperties {
	amount:Float
	isDeleted: Boolean
	isCanceled: Boolean
}




interface ResourcesAdderForRequestProperties @relationshipProperties {
	isDeleted: Boolean
	isCanceled: Boolean
	taskId: Int!
}
interface SpareAdderForRequestProperties @relationshipProperties {
	isDeleted: Boolean
	isCanceled: Boolean
	taskId: Int!
}
interface ResourcesAdderForDeliverProperties @relationshipProperties {
	isDeleted: Boolean
	isCanceled: Boolean
	taskId: Int!
	wareHouseId: Int
	amount: Float
	hasApproved: Boolean
}
interface SpareAdderForDeliverProperties @relationshipProperties {
	isDeleted: Boolean
	isCanceled: Boolean
	taskId: Int!
	wareHouseId: Int
	amount: Float
	hasApproved: Boolean
}

interface ResourcesAdderForUseProperties @relationshipProperties {
	isDeleted: Boolean
	isCanceled: Boolean
	taskId: Int!
	amount: Float
	hasApproved: Boolean
}
interface SpareAdderForUseProperties @relationshipProperties {
	isDeleted: Boolean
	isCanceled: Boolean
	taskId: Int!
	amount: Float
	hasApproved: Boolean
}




interface HasMemberProperties  @relationshipProperties { 
	isDeleted: Boolean  isCanceled: Boolean
	id:Int
  }
  interface IsDefaultOfProperties  @relationshipProperties { 
	isDeleted: Boolean  isCanceled: Boolean
	id:Int
  }
  interface AssignedtoProperties  @relationshipProperties { 
	hasDone: Boolean!
	isDeleted: Boolean  isCanceled: Boolean!
	taskId: Int!
}

interface CreatedByProperties  @relationshipProperties { 
	isDeleted: Boolean  isCanceled: Boolean
	id:Int
  }
  interface HasVirtualRelationProperties  @relationshipProperties { 
	isDeleted: Boolean  isCanceled: Boolean
	id:Int
  } 
  interface ParentOfProperties @relationshipProperties { 
	isDeleted: Boolean  isCanceled: Boolean
	id:Int
  }  
  
  type UserMaterialDeliverDetail @node(labels: ["UserMaterialDeliverDetail"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	
	canDelete: Boolean
	createdAt: LocalDateTime
	updatedAt: LocalDateTime
	isDeleted: Boolean
    isCanceled: Boolean
	key: String

	taskId: Int!
	wareHouseId: Int!
	amount: Float!
	deliveredDate: LocalDateTime!

	parentOfUser: UserVirtualWorkSpace! @relationship(type: "USER_DELIVERED_MATERIAL", direction: IN, properties: "ParentOfProperties")	
	parentOfSpare: Spare! @relationship(type: "DELIVERED_SPARE", direction: IN, properties: "ParentOfProperties")	
	parentOfResource: Resource! @relationship(type: "DELIVERED_RESOURCE", direction: IN, properties: "ParentOfProperties")	
 }

 type UserMaterialUseDetail @node(labels: ["UserMaterialUseDetail"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean
	createdAt: LocalDateTime
	updatedAt: LocalDateTime
	isDeleted: Boolean
    isCanceled: Boolean
	key: String

	taskId: Int!
	amount: Float!
	usedDate: LocalDateTime!

	parentOfUser: UserVirtualWorkSpace! @relationship(type: "USER_USED_MATERIAL", direction: IN, properties: "ParentOfProperties")	
	parentOfSpare: Spare! @relationship(type: "USED_SPARE", direction: IN, properties: "ParentOfProperties")	
	parentOfResource: Resource! @relationship(type: "USED_RESOURCE", direction: IN, properties: "ParentOfProperties")	
 }

  
type Spare @node(labels: ["Spare","Virtual"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean
	createdAt: LocalDateTime
	updatedAt: LocalDateTime
	isDeleted: Boolean
    isCanceled: Boolean
	key: String
	name: String
	referenceId: String @unique
	referenceLabel: [String]
	url: String
	urlType: String
	type: String

	materialRequestsDeliveredSpareOf: [MaterialRequestTask!]! @relationship(type: "DELIVEREDRESPAREOF", direction: IN, properties: "DeliveredSpareOfProps")
	materialRequestsHasVirtualRelation: [MaterialRequestTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	materialRequestsRequestedSpareOf: [MaterialRequestTask!]! @relationship(type: "REQUESTEDRESPAREOF", direction: IN, properties: "RequestedSpareOfProps")

	spareAdderUsersForRequest: [UserVirtualWorkSpace!]! @relationship(type: "SPARE_ADDER_FOR_REQUEST", direction: OUT, properties: "SpareAdderForRequestProperties")
	spareAdderUsersForDeliver: [UserVirtualWorkSpace!]! @relationship(type: "SPARE_ADDER_FOR_DELIVER", direction: OUT, properties: "SpareAdderForDeliverProperties")
	spareAdderUsersForUse: [UserVirtualWorkSpace!]! @relationship(type: "SPARE_ADDER_FOR_USE", direction: OUT, properties: "SpareAdderForUseProperties")

	parentOfSpare: SpareMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")	
}
type Resource @node(labels: ["Resource","Virtual"]) @mutation(operations: []) {
    id: Int @unique
	labels: [String]
	canDelete: Boolean
	createdAt: LocalDateTime
	updatedAt: LocalDateTime
	isDeleted: Boolean
    isCanceled: Boolean
	key: String
	name: String
	referenceId: String @unique
	referenceLabel: [String]
	url: String
	urlType: String
	type: String

	materialRequestsDeliveredResourcesOf: [MaterialRequestTask!]! @relationship(type: "DELIVEREDRESOURCESOF", direction: IN, properties: "DeliveredResourcesOfProps")
	materialRequestsHasVirtualRelation: [MaterialRequestTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	materialRequestsRequestedResourcesOf: [MaterialRequestTask!]! @relationship(type: "REQUESTEDRESOURCESOF", direction: IN, properties: "RequestedResourcesOfProps")

	resourcesAdderUsersForRequest: [UserVirtualWorkSpace!]! @relationship(type: "RESOURCE_ADDER_FOR_REQUEST", direction: OUT, properties: "ResourcesAdderForRequestProperties")
	resourcesAdderUsersForDeliver: [UserVirtualWorkSpace!]! @relationship(type: "RESOURCE_ADDER_FOR_DELIVER", direction: OUT, properties: "ResourcesAdderForDeliverProperties")
	resourcesAdderUsersForUse: [UserVirtualWorkSpace!]! @relationship(type: "RESOURCE_ADDER_FOR_USE", direction: OUT, properties: "ResourcesAdderForUseProperties")

	parentOfResource: ResourceMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")	

}

#type UserVirtualWorkSpace @node(labels: ["User","Virtual"]) @mutation(operations: [UPDATE]) {
	# id: Int @unique
	# labels: [String]
	# canDelete: Boolean
	# createdAt: LocalDateTime
	# updatedAt: LocalDateTime
	# isDeleted: Boolean
	# isCanceled: Boolean
	# key: String
	# name: String
	# userName: String
	# referenceId: String @unique
	# referenceLabel: [String]
	# url: String
	# urlType: String
	# type: String


	# userGroupsHasMember: [UserGroupVirtualWorkSpace!]! @relationship(type: "HAS_MEMBER", direction: IN, properties: "HasMemberProperties")
	# workSpacesHasMember: [WorkSpace!]! @relationship(type: "HAS_MEMBER", direction: IN, properties: "HasMemberProperties")
	# workSpacesIsDefaultOf: [WorkSpace!]! @relationship(type: "IS_DEFAULT_OF", direction: IN, properties: "IsDefaultOfProperties")
	# statesAssignedto: [WorkSpaceWorkFlowState!]! @relationship(type: "ASSIGNEDTO", direction: IN, properties: "AssignedtoProperties")
	# userOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")
	# nameOriginal: String @customResolver(requires: "referenceId referenceLabel url urlType")
	# faultsCreatedby: [FaultTask!]! @relationship(type: "CREATEDBY", direction: IN, properties: "CreatedByProperties")
	# faultsHasVirtualRelation: [FaultTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	# faultsRequestedby: [FaultTask!]! @relationship(type: "REQUESTEDBY", direction: IN, properties: "RequestedByProperties")

	# parentOfUser: UserMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	

	# spareAdderUsersForRequest: [Spare!]! @relationship(type: "SPARE_ADDER_FOR_REQUEST", direction: IN, properties: "SpareAdderForRequestProperties")
	# spareAdderUsersForDeliver: [Spare!]! @relationship(type: "SPARE_ADDER_FOR_DELIVER", direction: IN, properties: "SpareAdderForDeliverProperties")
	# spareAdderUsersForUse: [Spare!]! @relationship(type: "SPARE_ADDER_FOR_USE", direction: IN, properties: "SpareAdderForUseProperties")
 
    # resourcesAdderUsersForRequest: [Resource!]! @relationship(type: "RESOURCE_ADDER_FOR_REQUEST", direction: IN, properties: "ResourcesAdderForRequestProperties")
	# resourcesAdderUsersForDeliver: [Resource!]! @relationship(type: "RESOURCE_ADDER_FOR_DELIVER", direction: IN, properties: "ResourcesAdderForDeliverProperties")
	# resourcesAdderUsersForUse: [Resource!]! @relationship(type: "RESOURCE_ADDER_FOR_USE", direction: IN, properties: "ResourcesAdderForUseProperties")

	# deliveredMaterials: [UserMaterialDeliverDetail!]! @relationship(type: "USER_DELIVERED_MATERIAL", direction: OUT, properties: "ParentOfProperties")	
	# usedMaterials: [UserMaterialUseDetail!]! @relationship(type: "USER_USED_MATERIAL", direction: OUT, properties: "ParentOfProperties")	
	# isSystemUser: Boolean
	#}


type FacilityStructureVirtualTask @node(labels: ["Virtual","FacilityStructure"]) @mutation(operations: [UPDATE]) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean
	createdAt: LocalDateTime
	updatedAt: LocalDateTime
	isDeleted: Boolean
	isCanceled: Boolean
	key: String
	name: String
	nameOriginal: String @customResolver(requires: "referenceId referenceLabel url urlType")	
	referenceId: String @unique
	referenceLabel: [String]
	url: String
	urlType: String
	type: String
	referenceRootId: String
	referenceStructureId: String
	referenceBuildingId: String
	referenceBlockId: String
	referenceFloorId: String
	referenceSpaceId: String

	parentOfSpace: FacilityStructureMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")	
	defaultLocation: [UserVirtualWorkSpace!]! @relationship(type: "DEFAULT_LOCATION", direction: IN, properties: "ParentOfProperties")
	} 

type ComponentVirtualTask @node(labels: ["Component","Virtual"]) @mutation(operations: [UPDATE]) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean
	createdAt: LocalDateTime
	updatedAt: LocalDateTime
	isDeleted: Boolean
	isCanceled: Boolean
	key: String
	name: String
	referenceId: String @unique
	referenceLabel: [String]
	url: String
	urlType: String
	type: String
	parentOfComponent: ComponentMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

	}  
    
	type WareHouse @node(labels: ["WareHouse","Virtual"]) @mutation(operations: []) {
		id: Int @unique
		labels: [String]
		canDelete: Boolean
		createdAt: LocalDateTime
		updatedAt: LocalDateTime
		isDeleted: Boolean
		isCanceled: Boolean
		key: String
		name: String
		referenceId: String @unique
		referenceLabel: [String]
		url: String
		urlType: String
		type: String
	
		
		parentOfWareHouse: WareHouseMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")	
	
	}

	type Contact @node(labels: ["Contact","Virtual"]) @mutation(operations: []) {
		id: Int @unique
		labels: [String]
		canDelete: Boolean
		createdAt: LocalDateTime
		updatedAt: LocalDateTime
		isDeleted: Boolean
		isCanceled: Boolean
		key: String
		name: String
		referenceId: String @unique
		referenceLabel: [String]
		url: String
		urlType: String
		type: String
	
		
		parentOfContact: ContactMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")	
	}

	type OtherSystemInfo  @node(labels: ["$context.otherSystemLabel","Virtual"])  @mutation(operations: []) {
		id: Int @unique
		labels: [String]
		canDelete: Boolean
		createdAt: LocalDateTime
		updatedAt: LocalDateTime
		isDeleted: Boolean
		isCanceled: Boolean
		key: String
		name: String
		referenceId: String @unique
		referenceLabel: [String]
		url: String
		urlType: String
		type: String
		uid: String


		parentOfSiemens: SiemensMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		parentOfYys: YysMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")	
	  }
	  
	  type OtherSystemYys  @node(labels: ["Yys","Virtual"])  @mutation(operations: []) {
		id: Int @unique
		labels: [String]
		canDelete: Boolean
		createdAt: LocalDateTime
		updatedAt: LocalDateTime
		isDeleted: Boolean
		isCanceled: Boolean
		key: String
		name: String
		referenceId: String @unique
		referenceLabel: [String]
		url: String
		urlType: String
		type: String
		uid: String
	  }
	#type Siemens @node(labels: ["Siemens","Virtual"]) @mutation(operations: []) {
	#		id: Int @unique
	#		labels: [String]
	#		canDelete: Boolean
	#		createdAt: LocalDateTime
	#		updatedAt: LocalDateTime
	#		isDeleted: Boolean
	#		isCanceled: Boolean
	#		key: String
	#		name: String
	#		referenceId: String @unique
	#		referenceLabel: [String]
	#		url: String
	#		urlType: String
	#		type: String
		    
			
	#		parentOfSiemens: SiemensMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")	
	
	#}

	#type Yys @node(labels: ["Yys","Virtual"]) @mutation(operations: []) {
	#	id: Int @unique
	#	labels: [String]
	#	canDelete: Boolean
	#	createdAt: LocalDateTime
	#	updatedAt: LocalDateTime
	#	isDeleted: Boolean
	#	isCanceled: Boolean
	#	key: String
	#	name: String
	#	referenceId: String @unique
	#	referenceLabel: [String]
	#	url: String
	#	urlType: String
	#	type: String
	
		
	#	parentOfYys: YysMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")	
#}

type UserVirtualWorkSpaceForQuery @node(labels: ["User","Virtual"]) @mutation(operations: []) {
	id: Int @unique
	labels: [String]
	canDelete: Boolean
	createdAt: LocalDateTime
	updatedAt: LocalDateTime
	isDeleted: Boolean
	isCanceled: Boolean
	key: String
	name: String
	userName: String
	referenceId: String @unique
	referenceLabel: [String]
	url: String
	urlType: String
	type: String


	userGroupsHasMember: [UserGroupVirtualWorkSpace!]! @relationship(type: "HAS_MEMBER", direction: IN, properties: "HasMemberProperties")
	workSpacesHasMember: [WorkSpace!]! @relationship(type: "HAS_MEMBER", direction: IN, properties: "HasMemberProperties")
	workSpacesIsDefaultOf: [WorkSpace!]! @relationship(type: "IS_DEFAULT_OF", direction: IN, properties: "IsDefaultOfProperties")
	statesAssignedto: [WorkSpaceWorkFlowState!]! @relationship(type: "ASSIGNEDTO", direction: IN, properties: "AssignedtoProperties")
	userOriginal: JSON @customResolver(requires: "referenceId referenceLabel url urlType")
	nameOriginal: String @customResolver(requires: "referenceId referenceLabel url urlType")
	faultsCreatedby: [FaultTask!]! @relationship(type: "CREATEDBY", direction: IN, properties: "CreatedByProperties")
	faultsHasVirtualRelation: [FaultTask!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	faultsRequestedby: [FaultTask!]! @relationship(type: "REQUESTEDBY", direction: IN, properties: "RequestedByProperties")

	parentOfUser: UserMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	}

`;
export default CommonModuleSchema;