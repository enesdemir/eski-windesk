export const EmployeeOperationsModuleSchema = `#graphql
type Company {
    uid: ID @id @unique
    name: String!
    employees: [Employee!]! @relationship(type: "EMPLOYEE_OF_COMPANY", direction: IN, properties: "ParentOfProperties")
    Logo: Image @relationship(type: "COMPANY_LOGO", direction: OUT)
    isDeleted: Boolean
}


type Employee  @mutation(operations: []) {
    Company: Company @relationship(type: "EMPLOYEE_OF_COMPANY", direction: OUT, properties: "ParentOfProperties")
}	
 
`;

export default EmployeeOperationsModuleSchema;
