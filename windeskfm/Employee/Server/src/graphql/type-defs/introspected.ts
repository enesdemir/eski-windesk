import ClassificationModuleSchema from '../../classification/types/classification.type.definition';
import EmployeeOperationsModuleSchema from '../../employee-operations/types/employee-operations.type.definition';
import JobApplicationModuleSchema from '../../job-application/types/job-application.type.definition';
import CompanyModuleSchema from '../../company/types/company.type.definition';

export default `#graphql
scalar JSON
type JWT @jwt {
    roles: [String!]! @jwtClaim(path: "resource_access.realm-management.roles")
}


type AssignedtoProperties @relationshipProperties {
	hasDone: Boolean!
	isDeleted: Boolean  
	taskId: Int!
}

# REGISTER TYPES

${ClassificationModuleSchema}
${EmployeeOperationsModuleSchema}
${JobApplicationModuleSchema}
${CompanyModuleSchema}
`;
