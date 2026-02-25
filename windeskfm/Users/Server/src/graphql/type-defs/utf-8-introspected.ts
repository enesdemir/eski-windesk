import ClassificationModuleSchema from "src/classification/types/classification.type.definition";
import { InventoryModuleSchema } from "src/inventory/types/inventory.type.definition";
import CompositeRoleModuleSchema from "src/role/types/role.type.definition";

export default `#graphql
type JWT @jwt {
    roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
}

type CompositeRoleRelationProperties @relationshipProperties {
	isDeleted: Boolean!
}


scalar JSON

${InventoryModuleSchema}
${ClassificationModuleSchema}
${CompositeRoleModuleSchema}

union Material = Spare | Resource

type SpareInventoriesStoredInRelationship @relationshipProperties {
	isDeleted: Boolean!
	updatedAt: DateTime
	amount: Float
}

type ApplicationGroup {
	
	 uid: ID @id @unique
	labels: [String]
	applicationGroupsParentOf: [ApplicationGroups!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	hasMemberUsers: [User!]! @relationship(type: "HAS_MEMBER", direction: OUT, properties: "HasMemberProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: String!
}

type ApplicationGroups {
	
	 uid: ID
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	groupsParentOf: [Groups!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	name: String!
	parentOfApplicationGroups: [ApplicationGroup!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}

type CronJobs {
	
	 uid: ID
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	owner: String
	realm: String!
	rootsParentOf: [Root!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: DateTime
}

type FolderGroup {
	
	 uid: ID
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	folderGroupsParentOf: [FolderGroups!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: String!
}

type FolderGroups {
	
	 uid: ID
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	groupsParentOf: [Groups!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	name: String!
	parentOfFolderGroups: [FolderGroup!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}

type Groups {
	
	 uid: ID
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	owner: String
	parentOfApplicationGroups: [ApplicationGroups!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfFolderGroups: [FolderGroups!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfProjectGroups: [ProjectGroups!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfWorkSpaceGroups: [WorkSpaceGroups!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	rootsParentOf: [Root!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: DateTime
}

type HasMemberProperties @relationshipProperties {
	isDeleted: Boolean!
}


type HasVirtualRelationProperties @relationshipProperties {
	isDeleted: Boolean!
}

type Infra {
	
	 uid: ID
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	name: String!
	parentOfCronJobs: [CronJobs!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfGroups: [Groups!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfUsers: [Users!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}

type Inventory {
	
	uid: String
	labels: [String]
	hasVirtualRelationSpares: [Spare!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	hasVirtualRelationResources: [Resource!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	isDeleted: Boolean!
	name: String!
	storedInSpares: [Spare!]! @relationship(type: "STORED_IN", direction: OUT, properties: "SpareInventoriesStoredInRelationship")
	storedInResources: [Resource!]! @relationship(type: "STORED_IN", direction: OUT, properties: "ResourceInventoriesStoredInRelationship")
	storedInMaterials: [Material!]! @relationship(type: "STORED_IN", direction: OUT, properties: "SpareInventoriesStoredInRelationship")  # resource... de olur
}

type ParentOfProperties @relationshipProperties {
	isDeleted: Boolean
}

type ProjectGroups {
	
	 uid: ID
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	groupsParentOf: [Groups!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	name: String!
	realm: String!
}

type Root {
	
	 uid: ID
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	owner: String!
	parentOfCronJobs: [CronJobs!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfGroups: [Groups!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	parentOfUsers: [Users!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	tag: [String]!
	updatedAt: DateTime
}

type Spare @node(labels: ["Spare","Virtual"]) {
	
	uid: String
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	category: String!
	className: String!
	count: Float!
	createdAt: DateTime!
	creatorId: String!
	deletorId: String!
	description: String!
	externalNode: Boolean!
	inventoriesHasVirtualRelation: [Inventory!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	inventoriesStoredIn: [Inventory!]! @relationship(type: "STORED_IN", direction: IN, properties: "SpareInventoriesStoredInRelationship")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	measurementUnit: String!
	name: String!
	partNumber: String!
	referenceId: Float!
	referenceLabel: [String]!
	setNumber: String!
	structureName: String!
	supplier: String!
	tag: String!
	tagNumber: String!
	trId: String!
	type: Float!
	updatedAt: DateTime
}



type User {
	
	 uid: ID
	labels: [String]
	applicationGroupsHasMember: [ApplicationGroup!]! @relationship(type: "HAS_MEMBER", direction: IN, properties: "HasMemberProperties")
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	dateFormat: String!
	email: String!
	firstName: String!
	hasVirtualRelationVirtuals: [Virtual!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: OUT, properties: "HasVirtualRelationProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	language: String!
	lastName: String!
	referenceId: String!
	timeZone: String!
	username: String!
	company: String
	phone: String
	department: String
	jobTitle: String
	pid: String
	tag: [String]
	usersParentOf: [Users!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	inventory: [Inventory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	warehouseOfficerVirtuals: [Virtual!]! @relationship(type: "WAREHOUSE_OFFICER", direction: OUT, properties: "WarehouseOfficerProperties")
	workSpaceGroupsHasMember: [WorkSpaceGroup!]! @relationship(type: "HAS_MEMBER", direction: IN, properties: "HasMemberProperties")
	usersHasRoles: [Role!]! @relationship(type: "HAS_ROLE", direction: OUT, properties: "HasRoleProperties")
	image: [Image!]! @relationship(type: "IMAGE_OF", direction: OUT, properties: "ParentOfProperties")
	pidOrder: Float
	employeCatergories: [EmployeeCategory!]! @relationship(type: "EMPLOYEE_CATEGORY", direction: OUT,  properties: "ParentOfProperties")
	#requestTypes: [VirtualRequestType!]! @relationship(type: "REQUEST_TYPE_BY", direction: OUT, properties: "ParentOfProperties")
  	workSpaces: [VirtualWorkSpace!]! @relationship(type: "ASSIGNED_WORKSPACE", direction: OUT, properties: "ParentOfProperties")
	isSystemUser: Boolean
	isGroupAdmin: Boolean  #herhangi bir değer almayacak query için yardımcı prop

	requestTypeCodesByWorkSpace(workSpaceId: String, referenceId: String): [String]
		            @cypher(
			          statement: """
			         match (n:User {isDeleted:false, referenceId: $referenceId})-[r:ASSIGNED_WORKSPACE {isDeleted: false}]->
					 (k:WorkSpace {isDeleted:false, referenceId: $workSpaceId})-[:REQUEST_TYPE_BY {userId: n.referenceId, isDeleted:false}]->
					 (m:IssueRequestType:Virtual {isDeleted:false}) 
			        return distinct(m.referenceCode) as issueRequesTypeCodes""",columnName: "issueRequesTypeCodes"
                )

   requestTypeCodesOfAllUsersByWorkSpace(workSpaceId: String): JSON
	@cypher(
	statement: """
				match (n:User {isDeleted:false, referenceId: this.referenceId})-[r:ASSIGNED_WORKSPACE {isDeleted: false}]->
				(k:WorkSpace {isDeleted:false, referenceId: $workSpaceId})-[:REQUEST_TYPE_BY {userId: n.referenceId, isDeleted:false}]->
				(m:IssueRequestType:Virtual {isDeleted:false, language:'en'}) 
			return {user:n.referenceId, issueRequestTypes: m.referenceCode} as issueRequesTypeCodes""",columnName: "issueRequesTypeCodes"
		)
  workStatu: String
 compositeRoles: [CompositeRole!]! @relationship(type: "COMPOSITE_ROLES", direction: OUT, properties:"CompositeRoleRelationProperties")
}

type ParentOfPropertiesWithId @relationshipProperties { 
  isDeleted: Boolean!
  userId: String!
}

type WorkSpaceMain  @mutation(operations: []) {
  uid: ID @id @unique
  canDelete:Boolean
  createdAt: LocalDateTime
  isDeleted: Boolean
  key: String
  name: String
  realm: String
  updatedAt: LocalDateTime
  workSpaces: [VirtualWorkSpace!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type RequestTypeMain  @mutation(operations: []) {
  uid: ID @id @unique
  canDelete:Boolean
  createdAt: LocalDateTime
  isDeleted: Boolean
  key: String
  name: String
  realm: String
  updatedAt: LocalDateTime
  requestTypes: [VirtualRequestType!]!  @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
        
}

 type VirtualWorkSpace @node(labels: ["WorkSpace","Virtual"]) @mutation(operations: []) {
       uid: ID @id @unique
        labels: [String]

        key: String!
        createdAt: LocalDateTime!
        updatedAt: LocalDateTime
        isActive: Boolean!
        canDisplay: Boolean!
        isDeleted:Boolean!
        canDelete: Boolean!

        referenceId: String @unique
        referenceLabel: [String!]
        url: String
        urlType: String
        requestTypes: [VirtualRequestType!]! @relationship(type: "REQUEST_TYPE_BY", direction: OUT, properties: "ParentOfPropertiesWithId")
        workSpaceMain: WorkSpaceMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

           filteredUsers(workSpaceId: String, referenceIds: [String], requestType: String): [User]
		            @cypher(
			          statement: """
			         match (n:User {isDeleted:false})-[r:ASSIGNED_WORKSPACE {isDeleted: false}]->
					 (k:WorkSpace {isDeleted:false})-[:REQUEST_TYPE_BY {userId:n.referenceId, isDeleted:false}]->
					 (m:IssueRequestType:Virtual {isDeleted:false, referenceCode:$requestType}) where k.referenceId  = $workSpaceId and
					 n.referenceId in $referenceIds
			        return distinct(n) as filteredUsers""",columnName: "filteredUsers"
                )

 }
 type VirtualRequestType @node(labels: ["IssueRequestType","Virtual"]) @mutation(operations: []) {
        uid: ID @id @unique
        labels: [String]

        key: String!
        createdAt: LocalDateTime!
        updatedAt: LocalDateTime
        isActive: Boolean!
        canDisplay: Boolean!
        isDeleted:Boolean!
        canDelete: Boolean!
        language: String
        referenceCode: String
        referenceId: String @unique
        referenceLabel: [String!]
        url: String
        urlType: String
        workSpaces: [VirtualWorkSpace!]! @relationship(type: "REQUEST_TYPE_BY", direction: IN, properties: "ParentOfPropertiesWithId")
        requestTypeMain: RequestTypeMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
 }

type Image {
	
	 uid: ID
	labels: [String!]
	name: String
	url: String
	createdAt: DateTime
	isDeleted: Boolean
}

type UsersMain @node(labels: ["Users"]) {
	
	 uid: ID
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	owner: String
	parentOfUsers: [User!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	rootsParentOf: [Root!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: DateTime
}
type Users {
	
	 uid: ID
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime
	infrasParentOf: [Infra!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	owner: String
	parentOfUsers: [User!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	rootsParentOf: [Root!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	tag: [String]
	updatedAt: DateTime
}

type Virtual @node(labels: ["WareHouse"]) {
	
	 uid: ID
	labels: [String]
	canDelete: Boolean!
	createdAt: DateTime!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: Float!
	referenceLabel: [String]!
	trId: String!
	updatedAt: DateTime
	url: String!
	urlType: String!
	usersHasVirtualRelation: [User!]! @relationship(type: "HAS_VIRTUAL_RELATION", direction: IN, properties: "HasVirtualRelationProperties")
	usersWarehouseOfficer: [User!]! @relationship(type: "WAREHOUSE_OFFICER", direction: IN, properties: "WarehouseOfficerProperties")
	virtualNodeLabels: [String]!
	virtualPropertyFieldForTargetDatabase: String!
}

type WarehouseOfficerProperties @relationshipProperties {
	isDeleted: Boolean!
}

type WorkSpaceGroup {
	
	 uid: ID
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	hasMemberUsers: [User!]! @relationship(type: "HAS_MEMBER", direction: OUT, properties: "HasMemberProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	key: String!
	name: String!
	referenceId: String!
	workSpaceGroupsParentOf: [WorkSpaceGroups!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type WorkSpaceGroups {
	
	 uid: ID
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	groupsParentOf: [Groups!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean!
	key: String
	name: String!
	parentOfWorkSpaceGroups: [WorkSpaceGroup!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
}

type HasRoleProperties @relationshipProperties {
	isDeleted: Boolean!
	workSpaceId: String!
}

type RolesMain @node(labels: ["Roles"]) {
	
	 uid: ID
	labels: [String]
	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	name: String!
	owner: String!
	realm: String!
	tag: [String]
	updatedAt: DateTime
	parentOfRoles: [Role!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	rootsParentOf: [Root!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type Role @node(labels: ["Role"]) {
	
	 uid: ID
	labels: [String]
	canCopied: Boolean!
	canDelete: Boolean!
	code: String!
	displayName: String!
	isActive: Boolean!
	isDeleted: Boolean!
	key: String
	name: String!
	realm: String!
	rolesParentOf: [RolesMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	hasRoleOfUsers: [User!]! @relationship(type: "HAS_ROLE", direction: IN, properties: "HasRoleProperties")
}

type MainRolesNode @node(labels: ["MainRolesNode"]) {
	
	 uid: ID
	canCopied: Boolean
	canDelete: Boolean
	isActive: Boolean
	isDeleted: Boolean
	isRoot: Boolean
	name: String
	realm: String
	childrenOfMainNode: [MainRole!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type MainRole @node(labels: ["MainRole"]) {
	
	 uid: ID
	canDelete: Boolean
	clientRole: Boolean
	displayName: String
	isActive: Boolean
	isDeleted: Boolean
	name: String
	realm: String
	referenceId: String
	labels: [String]
	parentOfMainRoles: [MainRolesNode!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}

type CompositeRolesNode @node(labels: ["CompositeRolesNode"]) {
	
	 uid: ID
	canCopied: Boolean
	canDelete: Boolean
	isActive: Boolean
	isDeleted: Boolean
	isRoot: Boolean
	name: String
	realm: String
	childrenOfCompositeNode: [CompositeRole!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
}

type CompositeRole @node(labels: ["CompositeRole"]) {
	
	 uid: ID
	canDelete: Boolean
	clientRole: Boolean
	displayName: String
	description: String
	isActive: Boolean
	isDeleted: Boolean
	name: String
	realm: String
	referenceId: String
	subs: [String]
	parentOfCompositeRoles: [CompositeRolesNode!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    userAssignedRoles: [User!]! @relationship(type: "COMPOSITE_ROLES", direction: IN, properties:"CompositeRoleRelationProperties") 
  }
	

type UserSummary @node(labels: ["User"]) {
  id : Int

  uid: ID @id @unique
	
	email: String
	firstName: String!

	isDeleted: Boolean! 

	lastName: String!
	referenceId: String!


	username: String!

	pid: String
	isActive: Boolean!
	phone: String

	employeCatergories: [EmployeeCategory!]! @relationship(type: "EMPLOYEE_CATEGORY", direction: OUT,  properties: "ParentOfProperties")


    
}



`;
