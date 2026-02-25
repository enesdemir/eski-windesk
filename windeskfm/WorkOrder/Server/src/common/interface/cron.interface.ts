import { RecurringUnit } from "src/cron/cron.enum";

/**
 * Crud Interface for Endpoints
 */
export interface CronRepoInterface {
  /**
   * Create method  for Repository
   */
  //addNewJob(jobName: string, time: string,data:any);

  stopCronJob(jobName: string);

  getCronJobs();

  addNewTaskJobWithoutEndDate(recurringUnit:RecurringUnit, reccurringValue:string, data:{headerData:{},taskData:{name:string,key:string}}, startDate: string,createFunc?:any);

  addNewTaskJobWithEndDate(recurringUnit:RecurringUnit, reccurringValue:string, data:{headerData:{},taskData:{name:string,key:string}}, startDate: string,endDate: string,createFunc?:any)

  //getAllCronjobs(); // editlenecek

  //whenServerStartCreateCronJobTasks(dataOfCronNode:any,dataOfTaskNode:any);

  convertToRecurringCron(dateString:string, recurringUnit:RecurringUnit, recurringValue:string);
}
