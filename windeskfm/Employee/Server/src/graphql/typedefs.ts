import ClassificationModuleSchema from 'src/classification/types/classification.type.definition';
import EmployeeOperationsModuleSchema from 'src/employee-operations/types/employee-operations.type.definition';
import JobApplicationModuleSchema from 'src/job-application/types/job-application.type.definition';
import CompanyModuleSchema from 'src/company/types/company.type.definition';

export default `
${EmployeeOperationsModuleSchema}
${ClassificationModuleSchema}
${JobApplicationModuleSchema}
${CompanyModuleSchema}
`;
