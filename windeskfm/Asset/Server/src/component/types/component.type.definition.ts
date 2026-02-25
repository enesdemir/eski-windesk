import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

export const ComponentModuleSchema = `#graphql

type ${Neo4jLabelEnum.COMPONENT}  {
    id: Int @unique
    labels: [String!]
    canDelete: Boolean
    canDisplay: Boolean
    className: String
    count: Float!
    createdAt: DateTime
    description: String
    externalNode: Boolean
    isActive: Boolean
    isDeleted: Boolean
    key: String
    name: String
    tagNumber: String
    entegrasyonID: String
    serialNumber: String
    barCode: String
    ComponentType: [Type!]! @relationship(type: "PARENT_OF", direction: IN, properties: "ParentOfProperties")
    LocatedInFacilityStructures: [AssetFacilityStructure!]! @relationship(type: "LOCATED_IN", direction: OUT, properties: "ParentOfProperties")
    assetIdentifier: String
    installationDate: String
    warrantyDurationLabor :Float
    warrantyDurationParts:Float
    warrantyStartDate:String
    serialNo:String
    tag: [String!]
    isDesigoComponent: Boolean
    warrantyDurationUnitByDurationUnits: [DurationUnit!]! @relationship(type: "WARRANTY_DURATION_UNIT_BY", direction: OUT, properties: "AssetWarrantyDurationUnitByProperties")
    createdByContacts: [ContactVirtual!]! @relationship(type: "CREATED_BY", direction: OUT, properties: "AssetHasVirtualRelationProperties")
}



 type StickerTemplate {
    uid: ID @id @unique
	name: String
    templateSchema: String
    BackgroundImage: Image @relationship(type: "IMAGE_OF", direction: OUT, properties: "ParentOfProperties")
	isDeleted: Boolean
	Images: [Image!]! @relationship(type: "IMAGE_OF", direction: OUT, properties: "ParentOfProperties")
}

type Image {
    uid: ID @id @unique
    labels: [String]
    canDelete: Boolean
    canDisplay: Boolean
    createdAt: DateTime
    isActive: Boolean
    isDeleted: Boolean
    key: String
    name: String
    url: String
}
`;

export default ComponentModuleSchema;
