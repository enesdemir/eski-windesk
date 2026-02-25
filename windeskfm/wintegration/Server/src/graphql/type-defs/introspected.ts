
import SapModuleSchema from 'src/sap/types/sap.type.definition';


export default `#graphql
scalar JSON
type JWT @jwt {
    roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
}


# REGISTER TYPES

${SapModuleSchema}

`;
