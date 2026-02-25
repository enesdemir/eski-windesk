export default `#graphql

    uid: ID! @id @unique
    isDeleted: Boolean
    createdAt: String
    updatedAt: String
    trId: String

`;
export const VirtualNodeProps = `#graphql

    referenceId: String @unique
    targetNodeType: String
    targetServiceName: String

`;