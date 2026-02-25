import GraphQLJSON, { GraphQLJSONObject } from 'graphql-type-json';
import { relationshipDirective } from 'sgnm-neo4j-graphql/dist/graphql/directives';
import { AnnouncementModuleSchema } from 'src/announcement/types/announcement.type.defination';
import relationship from './RelationShips'

export default `#graphql
scalar JSON
type JWT @jwt {
    roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
}

${relationship}

${AnnouncementModuleSchema}

`;
