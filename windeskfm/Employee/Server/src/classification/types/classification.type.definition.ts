export const ClassificationModuleSchema = `#graphql



type ParentOfProperties @relationshipProperties { 
  isDeleted: Boolean 
}
type ClassifiedByProperties @relationshipProperties { 
  isDeleted: Boolean  

}
type Classification @mutation(operations: []) {
	#id: Int @unique
	uid: String @unique
	canDelete: Boolean
	isDeleted:Boolean
	
	name: String
	realm: String 
}

type EmployeeCategoryMain @node(labels: ["EmployeeCategoryMain"])  @mutation(operations: []) {
		#id: Int @unique
		uid: String @unique
		canDelete: Boolean!
		canDisplay: Boolean
		isActive: Boolean
		isDeleted: Boolean
		
		key: String
		name: String!
		realm: String
        tag: [String]
	
	
		parentOfEmployeeCategoryMain: Classification! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		
		employeeCategoriesTr: [EmployeeCategoryTr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
		employeeCategoriesEn: [EmployeeCategoryEn!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
		employeeCategoriesAr: [EmployeeCategoryAr!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties")
	}

	
	 
	
	 type EmployeeCategoryTr @node(labels: ["EmployeeCategory_tr"])  @mutation(operations: []) {
	 	# id: Int @unique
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

	 	parentOfEmployeeCategoryTr: EmployeeCategoryMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		employeeCategories: [EmployeeCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 

	 }

	 

	type EmployeeCategoryEn  @node(labels: ["EmployeeCategory_en"])  @mutation(operations: []) {
	 	#id: Int @unique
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
	 	
		parentOfEmployeeCategoryEn: EmployeeCategoryMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		employeeCategories: [EmployeeCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 
	  } 

	  type EmployeeCategoryAr  @node(labels: ["EmployeeCategory_ar"])  @mutation(operations: []) {
	 	#id: Int @unique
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
	 	
		parentOfEmployeeCategoryAr: EmployeeCategoryMain! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		employeeCategories: [EmployeeCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 
	  } 

	  type EmployeeCategory  @mutation(operations: []) {

	  	# id: Int @unique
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

		createdAt: LocalDateTime!
		updatedAt: LocalDateTime
	 	
		trParentOfEmployeeCategory: EmployeeCategoryTr! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		enParentOfEmployeeCategory: EmployeeCategoryEn! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		arParentOfEmployeeCategory: EmployeeCategoryAr! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		subEmployeeCategories: [EmployeeCategory!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 
		mainEmployeeCategories: [EmployeeCategory!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties") 
	  }	






	
	 
	
	 type EmployeeStatuTr @node(labels: ["EmployeeStatu_tr"])  @mutation(operations: []) {
	 	# id: Int @unique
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
		employeeStatus: [EmployeeStatu!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 

	 }

	 

	type EmployeeStatuEn  @node(labels: ["EmployeeStatu_en"])  @mutation(operations: []) {
	 	#id: Int @unique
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
	 	
		employeeStatus: [EmployeeStatu!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 
	  } 
	  
	  type EmployeeStatuAr  @node(labels: ["EmployeeStatu_ar"])  @mutation(operations: []) {
	 	#id: Int @unique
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
	 	
		employeeStatus: [EmployeeStatu!]! @relationship(type: "PARENT_OF", direction: OUT, properties: "ParentOfProperties") 
	  } 

	  type EmployeeStatu  @mutation(operations: []) {

	  	id: Int @unique
		  uid: String @unique
		  
	 	canDelete: Boolean!
	 	canDisplay: Boolean!
		isActive: Boolean!
	 	isDeleted: Boolean!
		activePointer: Boolean
		
		key: String!
		language: String!

	 	code: String!
	 	name: String!
		description: String
		tag: [String]
		selectable: Boolean!

		createdAt: LocalDateTime!
		updatedAt: LocalDateTime
	 	
		trParentOfEmployeeStatu: EmployeeStatuTr! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		enParentOfEmployeeStatu: EmployeeStatuEn! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
		arParentOfEmployeeStatu: EmployeeStatuAr! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")

		trustedEmployeeStatu1(realm: String!): [String]
		@cypher(
			statement: """
			   match (n: EmployeeStatu {isDeleted:false, code: this.code})
			    <-[:PARENT_OF*]
			   -(k {isDeleted:false, realm: $realm})
			   return DISTINCT(n.uid) as trustedNodes""",columnName: "trustedNodes"
		)	
	 
	  }
`

export default ClassificationModuleSchema;
