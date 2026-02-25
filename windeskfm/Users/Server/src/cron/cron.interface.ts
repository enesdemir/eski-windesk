/**
 * Crud Interface for Endpoints
 */
export interface CronRepoInterface {
  /**
   * Create method  for Repository
   */
  addNewJob(jobName: string, time: string);

  stopCronJob(jobName: string);

  getCronJobs();
  createUsers();
  deleteUsers();
  createMainRoles();
  createCompositeRoles();

  createApplicationGroups();
  reloginServiceAccount();
  addServiceUser();


  dropDbConnections(); // temp fix for - alhakeem
}
