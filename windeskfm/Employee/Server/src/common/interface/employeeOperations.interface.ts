export interface EmployeeOperationsInterface<T>  {
  
  create(data: T | any, category: T, header): any;

  createUserVirtual(data: T | any,  header)

  updateUserVirtual(data: T | any,  header)

  getMaxPidOrder (employeeCategory: string, header)
  
}
