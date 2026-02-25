export const CompositeRoleModuleSchema = `#graphql

scalar JSON

type CompositeRoleRelationProperties @relationshipProperties {
	isDeleted: Boolean!
}




type CompositeRole @node(labels: ["CompositeRole"]) {
	
	id : Int
  uid: ID @id @unique
	labels: [String]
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
    tanent: String,
	# parentOfCompositeRoles: [CompositeRolesNode!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
  userAssignedRoles: [User!]! @relationship(type: "COMPOSITE_ROLES", direction: IN, properties:"CompositeRoleRelationProperties") 
  }



`;

export default CompositeRoleModuleSchema;
