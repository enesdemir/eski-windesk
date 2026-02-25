import { Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { Cron, SchedulerRegistry } from '@nestjs/schedule';
import { CronRepoInterface } from 'src/common/interface/cron.interface';
import { RepositoryEnums } from '../common/const/repository.enum';
import { RecurringUnit } from './cron.enum';
import * as moment from 'moment';

@Injectable()
export class CronService implements OnApplicationBootstrap {
  constructor(
    @Inject(RepositoryEnums.CRON)
    private readonly cronRepository: CronRepoInterface,
  ) {}

  async onApplicationBootstrap() {
    //await this.cronRepository.getAllCronjobs();
    //await this.addNewTaskJob("güvenlikTaskı","2023-05-08 15:35:00",RecurringUnit.Hour,"1",{referenceId:"referenceId",taskData:{name:"güvenlikTaskı"}},{realm:"IFM"})
   
   
   // await this.cronRepository.addNewTaskJobWithoutEndDate(RecurringUnit.Day,"1",{headerData:{realm:"IFM",userid:"23456789"},taskData:{name:"task deneme",key:"uuid"}}, moment().toISOString(true));
  }

  // addNewJob(jobName: string, time: string,data:any) {
  //   return this.cronRepository.addNewJob(jobName, time,data);
  // }

  stopCronJob(jobName: string) {
    return this.cronRepository.stopCronJob(jobName);
  }

  //@Cron('* * * * * *')
  getCronJobs() {
    return this.cronRepository.getCronJobs();
  }
  
  //@Cron('30 * * * * *')
  // triggerMessage() {
  //   const x = generateUuid();
  //   const name = 'task' + x;
  //   const time = '10 ';
  //   this.addNewJob(name, time);
  // }

  // addNewTaskJob(jobName: string, time: string, recurringUnit:RecurringUnit, reccurringValue:string, data:any,header){
  //   return this.cronRepository.addNewTaskJob(jobName, time, recurringUnit, reccurringValue, data,header);
  // }
}
