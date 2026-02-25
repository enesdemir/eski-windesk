export const ClassificationModuleSchema = `#graphql



type ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean
  uid: String
}
type ClassifiedByProperties @relationshipProperties { 
  isDeleted: Boolean
  uid: String
}
type Classification @mutation(operations: []) {
	uid: String @unique
	canDelete: Boolean
	isDeleted:Boolean
	name: String
	realm: String 
	defaultRoles: [String]
}

type EmployeeCategoryMain @node(labels: ["EmployeeCategoryMain"])  @mutation(operations: []) {
	uid: String @unique
		canDelete: Boolean!
		canDisplay: Boolean
		isActive: Boolean
		isDeleted: Boolean
		key: String
		name: String!
		realm: String
        tag: [String]
		defaultRoles: [String]
	
	
		parentOfEmployeeCategoryMain: Classification! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		
		employeeCategoriesTr: [EmployeeCategoryTr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
		employeeCategoriesEn: [EmployeeCategoryEn!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	}

	
	 
	
	 type EmployeeCategoryTr @node(labels: ["EmployeeCategory_tr"])  @mutation(operations: []) {
		uid: String @unique
	 	canCopied: Boolean!
	 	canDelete: Boolean!
	 	isActive: Boolean!
	 	isDeleted: Boolean
	 	isRoot: Boolean!
	 	key: String!
	 	language: String!
	 	name: String!
	 	realm: String!
		defaultRoles: [String]


	 	parentOfEmployeeCategoryTr: EmployeeCategoryMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		employeeCategories: [EmployeeCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 

	 }

	 

	type EmployeeCategoryEn  @node(labels: ["EmployeeCategory_en"])  @mutation(operations: []) {
		uid: String @unique
	 	canCopied: Boolean!
	 	canDelete: Boolean!
	 	isActive: Boolean!
	 	isDeleted: Boolean
	 	isRoot: Boolean!
	 	key: String!
	 	language: String!
	 	name: String!
	 	realm: String!
	 	defaultRoles: [String]
		parentOfEmployeeCategoryEn: EmployeeCategoryMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		employeeCategories: [EmployeeCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 
	  } 

	  type EmployeeCategoryAr @node(labels: ["EmployeeCategory_ar"])  @mutation(operations: []) {
		uid: String @unique
	 	canCopied: Boolean!
	 	canDelete: Boolean!
	 	isActive: Boolean!
	 	isDeleted: Boolean
	 	isRoot: Boolean!
	 	key: String!
	 	language: String!
	 	name: String!
	 	realm: String!
	 	defaultRoles: [String]
		parentOfEmployeeCategoryAr: EmployeeCategoryMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		employeeCategories: [EmployeeCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 
	  } 

	

	  type EmployeeCategory  @mutation(operations: []) {

		uid: String @unique
	 	canDelete: Boolean!
	 	canDisplay: Boolean!
		isActive: Boolean!
	 	isDeleted: Boolean!
		key: String!
		language: String!

	 	code: String!
	 	name: String!
		description: String
		tag: [String]
		selectable: Boolean!
		defaultRoles: [String]
		createdAt: LocalDateTime!
		updatedAt: LocalDateTime
	 	
		trParentOfEmployeeCategory: EmployeeCategoryTr! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		enParentOfEmployeeCategory: EmployeeCategoryEn! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		arParentOfEmployeeCategory: EmployeeCategoryAr! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		subEmployeeCategories: [EmployeeCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 
		mainEmployeeCategories: [EmployeeCategory!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties") 
	 
	   employeeCategoryFirstLevel(code: String!, language: String!): [EmployeeCategory]
		@cypher(
			statement: """
			   MATCH (root:EmployeeCategory {isDeleted:false,language: $language})
				WHERE NOT (root)<-[:PARENT_OF {isDeleted:false}]-(:EmployeeCategory)
				WITH root
				MATCH path = (root)-[:PARENT_OF* {isDeleted:false}]->
				(child:EmployeeCategory {isDeleted:false,code: $code})
				RETURN root AS topParent""",columnName: "topParent"
				)
	  }	

 

`



export default ClassificationModuleSchema;
