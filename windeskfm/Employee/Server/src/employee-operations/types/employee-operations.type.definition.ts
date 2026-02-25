export const EmployeeOperationsModuleSchema = `#graphql

type ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean!
}
type ParentOfPropertiesWithId @relationshipProperties { 
  isDeleted: Boolean!
  employeeId: String!
}
type ImageOfProperties @relationshipProperties {
	isDeleted: Boolean!
}

type EmployeeOfProperties @relationshipProperties { 
  isDeleted: Boolean!
}

type ClassifiedByEmployeeStatuProperties @relationshipProperties { 
  isDeleted: Boolean!
  createdAt: LocalDateTime! 
  createdAtStr: String!
}


type EmployeeMain  @mutation(operations: []) {

    uid: ID @id @unique
    canDelete: Boolean!
    canDisplay: Boolean
    isActive: Boolean
    isDeleted: Boolean
    key: String
    name: String!
    realm: String
    tag: [String]

    employes: [Employee!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
}	


type Employee  @mutation(operations: []) {

    uid: ID @id @unique

    key: String!
    createdAt: LocalDateTime!
    updatedAt: LocalDateTime
    description: String
    isActive: Boolean!
    canDisplay: Boolean!
    isDeleted: Boolean!
    canDelete: Boolean!
    name: String

    
    employeeCategoryStr: String
    pidOrder: Float
    pid: String

    
    firstName: String!
    firstName_ar: String
    lastName:String!
    lastName_ar:String
    email:String
    company:String!
    department:String
    jobTitle:String!
    jobTitle_ar:String
    tag: [String]
    phone:String!
    tckn: String
    gender: String
    imageOfEmployee: [Image!]! @relationship(type: "IMAGE_OF", direction: OUT, properties: "ImageOfProperties")
    parentOfEmployee: EmployeeMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties") 
    userOfEmployee: User @relationship(type: "EMPLOYEE_OF", direction: OUT properties: "EmployeeOfProperties")
    cardOfEmployee: [EmployeeCard!]! @relationship(type: "USING_OF", direction: OUT properties: "EmployeeOfProperties")

    statuOfEmployee: [EmployeeStatu!]! @relationship(type: "CLASSIFIED_BY", direction: OUT, properties: "ClassifiedByEmployeeStatuProperties") 
    attachedDocuments: [Document!]! @relationship(type: "ATTACHEDDOCUMENTS", direction: OUT, properties: "ImageOfProperties")
    attachedImages: [Image!]! @relationship(type: "ATTACHEDIMAGES", direction: OUT, properties: "ImageOfProperties")

    requestTypes: [VirtualRequestType!]! @relationship(type: "REQUEST_TYPE_BY", direction: OUT, properties: "ParentOfProperties")
    workSpaces: [VirtualWorkSpace!]! @relationship(type: "ASSIGNED_WORKSPACE", direction: OUT, properties: "ParentOfProperties")
  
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
      uid: ID @id @unique
      labels: [String]
      canDelete: Boolean
      canDisplay: Boolean
      createdAt: LocalDateTime
      updatedAt: LocalDateTime
      isActive: Boolean
      isDeleted: Boolean
      key: String
      name: String
      url: String
    }

    type Document {
      
      uid: ID @id @unique
      labels: [String]
      canDelete: Boolean!
      canDisplay: Boolean!
      createdAt: LocalDateTime!
      updatedAt: LocalDateTime
      isActive: Boolean!
      isDeleted: Boolean!
      key: String!
      
      name: String!
      url: String!
    }

    type User  @node( labels: ["Virtual","User"]) {

      uid: ID @id @unique

      labels: [String]

      key: String!
      createdAt: LocalDateTime!
      updatedAt: LocalDateTime
      isActive: Boolean!
      canDisplay: Boolean!
      isDeleted:Boolean!
      canDelete: Boolean!

      referenceId: String
      referenceLabel: [String!]
      url: String
      urlType: String
      pid: String
      
      imageOfUser: Image @relationship(type: "IMAGE_OF", direction: OUT, properties: "ImageOfProperties")
      parentOfUser: UserMain @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
      employeeOfUser: Employee @relationship(type: "EMPLOYEE_OF", direction: IN, properties: "EmployeeOfProperties")
    }

    type UserMain  @mutation(operations: []) {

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

      users: [User!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
      }	


      type EmployeeCard  @mutation(operations: []) {

      uid: ID @id @unique
      key: String!
      createdAt: LocalDateTime!
      updatedAt: LocalDateTime
      description: String
      isActive: Boolean!
      canDisplay: Boolean!
      isDeleted: Boolean!
      canDelete: Boolean!
      pid: String
      cardNumber: String!
      deactivationReason: String
      tag: [String]
      usingOfEmployee: Employee! @relationship(type: "USING_OF", direction: IN, properties: "EmployeeOfProperties") 
      }	


  type EmployeeCardTemplate {
    name: String
    isDeleted: Boolean
    uid: ID @id @unique
    templateSchema: String
    BackgroundImage: Image @relationship(type: "IMAGE_OF", direction: OUT, properties: "ImageOfProperties")
  }
`;

export default EmployeeOperationsModuleSchema;
