export const FloorPlanModuleSchema = `#graphql

type FloorPlan {
	id: Int
	labels: [String]
	isDeleted: Boolean!
	createdAt: DateTime!
	updatedAt: DateTime
	planSpaceId: String!
	mappedSpaces: [MappedSpace!]! @relationship(type: "MAPPED_SPACE", direction: OUT)
}

type MappedSpace {
	id: Int
	labels: [String]
	isDeleted: Boolean!
	createdAt: DateTime!
	updatedAt: DateTime
	coordinates: String!
	sqft: Float!
	space: Space! @relationship(type: "SPACE_OF", direction: OUT, properties: "SpaceOfProperties")
	floorPlan: FloorPlan! @relationship(type: "MAPPED_SPACE", direction: IN)

}

interface SpaceOfProperties @relationshipProperties {
	isDeleted: Boolean!
}

`;
export default FloorPlanModuleSchema;
