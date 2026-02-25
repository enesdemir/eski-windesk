export const EmployeeOperationsModuleSchema = `#graphql

type ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean

}

# type EmployeeMain  @mutation(operations: []) {

#     uid: String @unique
#     canDelete: Boolean!
#     canDisplay: Boolean
#     isActive: Boolean
#     isDeleted: Boolean

#     key: String
#     name: String!
#     realm: String
#     tag: [String]

#     employes: [Employee!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# }	
# type Employee  @mutation(operations: []) {

#   uid: String @unique
#     canDelete: Boolean!
#     canDisplay: Boolean!
#     isActive: Boolean!
#     isDeleted: Boolean!

#     key: String!
#     name: String!
#     description: String!
#     tag: [String]
    
#     employeeCategoryStr: String!
#     pidOrder: Float!
#     pid: String!

#     createdAt: LocalDateTime!
#     updatedAt: LocalDateTime

#     emplooyeCategory: [EmployeeCategory!]! @relationship(type: "EMPLOYEE_CATEGORY", direction: OUT,  properties: "ParentOfProperties")

#     parentOfEmployee: EmployeeMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

   
# }	
# type User  @mutation(operations: []) {
#   username: String!
#   isDeleted: Boolean!
#   employeCatergories: [EmployeeCategory!]! @relationship(type: "EMPLOYEE_CATEGORY", direction: OUT,  properties: "ParentOfProperties")
#   pidOrder: Float!
#   parentOfUser: UserMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
# }
# type UserMain @node(labels: ["Users"]) @mutation(operations: []) {
#   realm: String!
#   isDeleted: Boolean!

# }

`

export default EmployeeOperationsModuleSchema;
