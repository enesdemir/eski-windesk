export interface EmployeeOperationsInterface<T>  {
  
  create(data: T | any, category: T, header): any;
  
}