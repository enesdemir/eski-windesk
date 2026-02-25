import ClassificationModuleSchema from 'src/classification/types/classification.type.definition';
import EmployeeOperationsModuleSchema from 'src/employee-operations/types/employee-operations.type.definition';
import InventoryModuleSchema from 'src/inventory/types/inventory.type.definition';
import UsersModuleSchema from 'src/users/types/users.type.definition';
import ActivationModuleSchema from 'src/activation/types/activation.type.definition';
import CompositeRoleModuleSchema from 'src/role/types/role.type.definition';
export default `
${InventoryModuleSchema}
${ClassificationModuleSchema}
${EmployeeOperationsModuleSchema}
${UsersModuleSchema}
${ActivationModuleSchema}
${CompositeRoleModuleSchema}

`;
