export default `#graphql
    uid: ID! @id @unique
    isDeleted: Boolean
    createdAt: LocalDateTime
    updatedAt: LocalDateTime
    trId: String
    realm: String
`;
export const VirtualNodeProps = `#graphql

    referenceId: String @unique
    targetNodeType: String
    targetServiceName: String

`;
