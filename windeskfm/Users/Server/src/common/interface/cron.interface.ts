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
}
