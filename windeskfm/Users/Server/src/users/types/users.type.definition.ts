export const UsersModuleSchema = `#graphql

scalar JSON

type CompositeRoleRelationProperties @relationshipProperties {
	isDeleted: Boolean!
}

type HasMemberProperties @relationshipProperties {
	isDeleted: Boolean!
}


type HasVirtualRelationProperties @relationshipProperties {
	isDeleted: Boolean!
}


type ParentOfProperties @relationshipProperties {
	isDeleted: Boolean
}

type ParentOfPropertiesWithId @relationshipProperties { 
  isDeleted: Boolean!
  userId: String!
}  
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
  id : Int

  uid: ID @id @unique
	labels: [String]

	canDelete: Boolean!
	canDisplay: Boolean!
	createdAt: DateTime!
  updatedAt:DateTime

	email: String
	firstName: String

	isActive: Boolean!
	isDeleted: Boolean!
	key: String!

  pid: String

	lastName: String
	referenceId: String!

	username: String!

  company: String
  phone: String
	department: String
	jobTitle: String
	tag: [String]
	usersParentOf: [UsersMain!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
	inventory: [Inventory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
  image: [Image!]! @relationship(type: "IMAGE_OF", direction: OUT, properties: "ParentOfProperties")
	employeCatergories: [EmployeeCategory!]! @relationship(type: "EMPLOYEE_CATEGORY", direction: OUT,  properties: "ParentOfProperties")
  employee: [Employee!]! @relationship(type: "USER_OF", direction: OUT, properties: "UserOfProperties")
  isSystemUser: Boolean,

  #requestTypes: [VirtualRequestType!]! @relationship(type: "REQUEST_TYPE_BY", direction: OUT, properties: "ParentOfProperties")
  workSpaces: [VirtualWorkSpace!]! @relationship(type: "ASSIGNED_WORKSPACE", direction: OUT, properties: "ParentOfProperties")
  activationKeys: [ActivationKey!]! @relationship(type: "HAS_ACTIVATION_KEY", direction: OUT, properties:"ActivationKeyProperties")

  isGroupAdmin: Boolean  #herhangi bir değer almayacak query için yardımcı prop

  requestTypeCodesByWorkSpace(workSpaceId: String, referenceId: String): [String]
		            @cypher(
			          statement: """
			         match (n:User {isDeleted:false, referenceId: $referenceId})-[r:ASSIGNED_WORKSPACE {isDeleted: false}]->
					 (k:WorkSpace {isDeleted:false, referenceId: $workSpaceId})-[:REQUEST_TYPE_BY {userId: n.referenceId, isDeleted:false}]->
					 (m:IssueRequestType:Virtual {isDeleted:false}) 
			        return distinct(m.refrerenceCode) as issueRequesTypeCodes""",columnName: "issueRequesTypeCodes"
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

type UsersMain @node(labels: ["Users"]) {
  uid: ID @id @unique
	labels: [String]
	canCopied: Boolean
	canDelete: Boolean!
	canDisplay: Boolean
	createdAt: DateTime

	isActive: Boolean!
	isDeleted: Boolean!
	isRoot: Boolean
	key: String
	name: String!
	owner: String
	parentOfUsers: [User!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	realm: String!
	
	tag: [String]
	updatedAt: DateTime
}



type ImageOfProperties @relationshipProperties {
	isDeleted: Boolean!
}

type UserOfProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type Image {
   
     uid: ID @id @unique
      labels: [String]
      canDelete: Boolean!
      canDisplay: Boolean!
      createdAt: DateTime!
      isActive: Boolean!
      isDeleted: Boolean!
      key: String!
      name: String!
      url: String!
      imageOfUser: User! @relationship(type: "IMAGE_OF", direction: IN, properties: "ImageOfProperties")
    }




type Employee  @node( labels: ["Virtual","Employee"]) {
      #id: Int
      uid: ID @id @unique

      labels: [String]

      key: String!
      createdAt: DateTime!
      updatedAt: DateTime
      isActive: Boolean!
      canDisplay: Boolean!
      isDeleted:Boolean!
      canDelete: Boolean!

      referenceId: String
      referenceLabel: [String!]
      url: String
      urlType: String
      pid: String
      pidOrder: Float
      
      parentOfEmployee: EmployeeMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
      userOfEmployee: User @relationship(type: "USER_OF", direction: IN, properties: "UserOfProperties")
    }

    type EmployeeMain  @mutation(operations: []) {

      #id: Int @unique
      uid: ID @id @unique

      canDelete: Boolean!
      canDisplay: Boolean
      isActive: Boolean
      isDeleted: Boolean
      key: String
      name: String!
      realm: String
      tag: [String]

      employies: [Employee!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
      }	



`;

export default UsersModuleSchema;
