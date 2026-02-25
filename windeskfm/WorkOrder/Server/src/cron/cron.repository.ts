/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, Injectable, OnApplicationBootstrap, OnModuleInit } from '@nestjs/common';
import { Cron, SchedulerRegistry } from '@nestjs/schedule';
import { NestKafkaService } from '@signumtte/ifmcommon';
import { Neo4jService, assignDtoPropToEntity } from '@signumtte/sgnm-neo4j/dist';
import { CronRepoInterface } from '../common/interface/cron.interface';
import { RecurringUnit } from './cron.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { ConfigService } from '@nestjs/config';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const CronJob = require('cron').CronJob;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const moment = require('moment');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const cronParser = require('cron-parser');
@Injectable()
export class CronRepository implements CronRepoInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private schedulerRegistry: SchedulerRegistry,
    private readonly configService: ConfigService,
  ) {}

  // async getAllCronjobs(){
  //   try {
  //     let realm = await this.configService.get("KEYCLOAK_REALM");

  //     const cronJobs = await this.neo4jService.findChildrensByLabelsAndFilters(
  //     [Neo4jLabelEnum.CRONJOBS],{isDeleted:false, isCanceled:false,realm},
  //     [Neo4jLabelEnum.CRONJOB],{isDeleted:false, isCanceled:false},
  //     RelationName.PARENT_OF,{isDeleted:false, isCanceled:false},1)

  //     if(cronJobs.length > 0){

  //       for (let i = 0; i < cronJobs.length; i++) {

  //         if(cronJobs[i].get('children').properties.endDate.length>0){

  //           const job = new CronJob(`${cronJobs[i].get('children').properties.cronValue}`, async () => {

  //             const currentDate = moment();
  //             const diff = moment.duration(currentDate.diff(cronJobs[i].get('children').properties.startDate)).asDays();

  //             const end = cronJobs[i].get('children').properties.endDate;
  //             const duration = moment.duration(end.diff(cronJobs[i].get('children').properties.startDate));
  //             const daysDiff = duration.asDays();

  //             if (diff >= 0 && diff <= daysDiff) {
  //               console.log(`Cron job is running. Current date: ${currentDate.format()}`);

  //               // const parentAndChild= await this.neo4jService.findChildrensByLabelsAndFilters(
  //               //   [Neo4jLabelEnum.CRONJOBS],{realm:"IFM",isDeleted:false, isCanceled:false},
  //               //   [Neo4jLabelEnum.CRONJOB],{isDeleted:false, isCanceled:false,name:"jobName"},
  //               //   RelationName.PARENT_OF, {isDeleted:false, isCanceled:false},
  //               //   1);

  //                   // task oluşacak

  //                   // await this.createCronJobFromDetailsNode(
  //                   //   parentAndChild[0].get('children').identity.low,
  //                   //   parentAndChild[0].get('children').labels);

  //                   const findCronjobChildren= await this.neo4jService.findChildrensByIdAndFilters(
  //                     cronJobs[i].get('children').identity.low,
  //                     cronJobs[i].get('children').labels,
  //                     { isDeleted:false, isCanceled:false },
  //                     [Neo4jLabelEnum.TASK_DETAIL],
  //                     {isDeleted:false, isCanceled:false},
  //                     RelationName.PARENT_OF,
  //                     {isDeleted:false, isCanceled:false},
  //                     1
  //                   );

  //                   let taskNode = await this.neo4jService.createNode(findCronjobChildren[0].get('children').properties,[Neo4jLabelEnum.TASK]);

  //                   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //                     taskNode.identity.low,
  //                     taskNode.labels,
  //                     {isDeleted:false, isCanceled:false},
  //                     cronJobs[i].get('children').identity.low,
  //                     cronJobs[i].get('children').labels,
  //                     {isDeleted:false, isCanceled:false},
  //                     "CREATED_FROM_CRONJOB",// değişecek
  //                     {isDeleted:false, isCanceled:false},
  //                   );

  //                    console.log("task oluşturuldu",taskNode.identity.low);

  //             }

  //             if (currentDate > end) {

  //               job.stop();
  //             }

  //               // task oluşacak

  //               await this.createCronJobFromDetailsNode(
  //                 parentAndChild[0].get('children').identity.low,
  //                 parentAndChild[0].get('children').labels);

  //               const findCronjobChildren= await this.neo4jService.findChildrensByIdAndFilters(
  //                 parentAndChild[0].get('children').identity.low,
  //                 parentAndChild[0].get('children').labels,
  //                 { isDeleted:false, isCanceled:false },
  //                 [Neo4jLabelEnum.TASK_DETAIL],
  //                 {isDeleted:false, isCanceled:false},
  //                 RelationName.PARENT_OF,
  //                 {isDeleted:false, isCanceled:false},
  //                 1
  //               );

  //               let taskNode = await this.neo4jService.createNode(findCronjobChildren[0].get('children').properties,[Neo4jLabelEnum.TASK]);

  //               await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //                 taskNode.identity.low,
  //                 taskNode.labels,
  //                 {isDeleted:false, isCanceled:false},
  //                 parentAndChild[0].get('children').identity.low,
  //                 parentAndChild[0].get('children').labels,
  //                 {isDeleted:false, isCanceled:false},
  //                 "CREATED_FROM_CRONJOB",// değişecek
  //                 {isDeleted:false, isCanceled:false},
  //               );

  //                console.log("task oluşturuldu",taskNode.identity.low);

  //             }

  //           );

  //           this.schedulerRegistry.addCronJob(cronJobs[i].get('children').properties.name, job);
  //           job.start();

  //         }else {

  //           const job = new CronJob(`${cronJobs[i].get('children').properties.cronValue}`, async () => {

  //               // task oluşacak

  //               // await this.createCronJobFromDetailsNode(
  //               //   parentAndChild[0].get('children').identity.low,
  //               //   parentAndChild[0].get('children').labels);

  //               const findCronjobChildren= await this.neo4jService.findChildrensByIdAndFilters(
  //                 cronJobs[i].get('children').identity.low,
  //                 cronJobs[i].get('children').labels,
  //                 { isDeleted:false, isCanceled:false },
  //                 [Neo4jLabelEnum.TASK_DETAIL],
  //                 {isDeleted:false, isCanceled:false},
  //                 RelationName.PARENT_OF,
  //                 {isDeleted:false, isCanceled:false},
  //                 1
  //               );

  //               let taskNode = await this.neo4jService.createNode(findCronjobChildren[0].get('children').properties,[Neo4jLabelEnum.TASK]);

  //               await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //                 taskNode.identity.low,
  //                 taskNode.labels,
  //                 {isDeleted:false, isCanceled:false},
  //                 cronJobs[i].get('children').identity.low,
  //                 cronJobs[i].get('children').labels,
  //                 {isDeleted:false, isCanceled:false},
  //                 "CREATED_FROM_CRONJOB",// değişecek
  //                 {isDeleted:false, isCanceled:false},
  //               );

  //                console.log("task oluşturuldu",taskNode.identity.low);

  //           });

  //           this.schedulerRegistry.addCronJob(cronJobs[i].get('children').properties.name, job);
  //           job.start();

  //         }

  //       }
  //     }

  //   } catch (error) {
  //     throw new HttpException(error,500);
  //   }
  // }

  // addNewJob(jobName: string, time: string,data:any) {

  //   //let string = this.convertToCron(time);
  //   jobName = jobName +'_'+  "adad"
  //   let string = this.convertToRecurringCron(time,RecurringUnit.Month,"1")

  //   const job = new CronJob(`${string}`, async () => {
  //     //console.log(`time (${string}) for job ${jobName} to run!`);
  //   const cronJobNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.CRONJOB],{isDeleted:false, isCanceled:false,name:jobName})
  //     if(cronJobNode.length>0){
  //       throw new HttpException("bu cronjob zaten var",500);
  //     }else {

  //     }
  //    let newNode = await this.neo4jService.createNode(data,["DenemeTask"])
  //    let node= await this.neo4jService.findByIdAndFilters(newNode['identity'].low,newNode['labels']);
  //    console.log(node);
  //   });

  //   this.schedulerRegistry.addCronJob(jobName, job);
  //   job.start();

  //   //console.log(`Job ${jobName} added for every ${string} seconds`);
  // }

  async addNewTaskJobWithoutEndDate(
    recurringUnit: RecurringUnit,
    reccurringValue: string,
    data: any,
    startDate: string,
    createFunc?: any,
  ) {
    try {
      const { referenceId, taskData } = data;

      let string = this.convertToRecurringCron(startDate, recurringUnit, reccurringValue);
      let realm = await this.configService.get('KEYCLOAK_REALM');

      const job = new CronJob(`${string}`, async () => {
        const parentAndChild = await this.neo4jService.findChildrensByLabelsAndFilters(
          [Neo4jLabelEnum.CRONJOBS],
          { realm, isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.CRONJOB],
          { isDeleted: false, isCanceled: false, name: taskData.name + '_' + taskData.key },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (parentAndChild.length > 0) {
          // task oluşacak

          // await this.createCronJobFromDetailsNode(
          //   parentAndChild[0].get('children').identity.low,
          //   parentAndChild[0].get('children').labels);

          const findCronjobChildren = await this.neo4jService.findChildrensByIdAndFilters(
            parentAndChild[0].get('children').identity.low,
            parentAndChild[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.TASK_DETAIL],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          //* buraya task create fonksiyonu gelecek
          // let taskNode = await createFunc(JSON.parse(findCronjobChildren[0].get('children').properties.details),JSON.parse(findCronjobChildren[0].get('children').properties.header))

          let taskNode = await this.neo4jService.createNode(findCronjobChildren[0].get('children').properties, [
            Neo4jLabelEnum.TASK,
          ]);

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            taskNode.identity.low,
            taskNode.labels,
            { isDeleted: false, isCanceled: false },
            parentAndChild[0].get('children').identity.low,
            parentAndChild[0].get('children').labels,
            { isDeleted: false, isCanceled: false },
            'CREATED_FROM_CRONJOB',
            { isDeleted: false, isCanceled: false },
          );

          console.log('task oluşturuldu', taskNode.id);
        } else {
          let finalCronJobNode = await this.neo4jService.createNode(
            {
              cronValue: string,
              name: taskData.name + '_' + taskData.key,
              startDate,
              endDate: '',
              isDeleted: false,
              isCanceled: false,
            },
            [Neo4jLabelEnum.CRONJOB],
          );
          let finalTaskDetailNode = await this.neo4jService.createNode(
            { name: taskData.name, isDeleted: false, isCanceled: false, details: taskData, header: taskData },
            [Neo4jLabelEnum.TASK_DETAIL],
          );
          let finalUserDetailNode = await this.neo4jService.createNode(
            { referenceId, isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER_DETAIL],
          );

          await this.neo4jService.addRelations(finalCronJobNode.identity.low, parentAndChild[0].get('n').identity.low);
          await this.neo4jService.addRelations(finalTaskDetailNode.identity.low, finalCronJobNode.identity.low);
          await this.neo4jService.addRelations(finalUserDetailNode.identity.low, finalCronJobNode.identity.low);

          console.log('cronjob oluşturuldu');
        }
      });

      this.schedulerRegistry.addCronJob(taskData.name + '_' + taskData.key, job);
      job.start();

      console.log(`Job ${taskData.name + '_' + taskData.key} added for every ${string} seconds`);
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async addNewTaskJobWithEndDate(
    recurringUnit: RecurringUnit,
    reccurringValue: string,
    data: { headerData: {}; taskData: { name: string; key: string } },
    startDate: string,
    endDate: string,
    createFunc?: any,
  ) {
    try {
      const { headerData, taskData } = data;

      let string = this.convertToRecurringCron(startDate, recurringUnit, reccurringValue);

      const start = moment(startDate);
      const end = moment(endDate);
      const duration = moment.duration(end.diff(start));
      const daysDiff = duration.asDays();

      let realm = await this.configService.get('KEYCLOAK_REALM');

      const job = new CronJob(`${string}`, async () => {
        const currentDate = moment();
        const diff = moment.duration(currentDate.diff(start)).asDays();

        if (diff >= 0 && diff <= daysDiff) {
          console.log(`Cron job is running. Current date: ${currentDate.format()}`);

          const parentAndChild = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.CRONJOBS],
            { realm, isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.CRONJOB],
            { isDeleted: false, isCanceled: false, name: 'jobName' },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (parentAndChild.length > 0) {
            // task oluşacak

            const findCronjobChildren = await this.neo4jService.findChildrensByIdAndFilters(
              parentAndChild[0].get('children').identity.low,
              parentAndChild[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.TASK_DETAIL],
              { isDeleted: false, isCanceled: false },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              1,
            );

            // değişecek

            // let taskNode = await createFunc(JSON.parse(findCronjobChildren[0].get('children').properties.details),JSON.parse(findCronjobChildren[0].get('children').properties.header))
            let taskNode = await this.neo4jService.createNode(findCronjobChildren[0].get('children').properties, [
              Neo4jLabelEnum.TASK,
            ]);

            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              taskNode.id,
              taskNode.labels,
              { isDeleted: false, isCanceled: false },
              parentAndChild[0].get('children').identity.low,
              parentAndChild[0].get('children').labels,
              { isDeleted: false, isCanceled: false },
              'CREATED_FROM_CRONJOB', // değişecek
              { isDeleted: false, isCanceled: false },
            );

            console.log('task created', taskNode.id);
          } else {
            let finalCronJobNode = await this.neo4jService.createNode(
              { cronValue: string, startDate, endDate, name: 'jobName', isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.CRONJOB],
            );
            let finalTaskDetailNode = await this.neo4jService.createNode(
              { name: 'taskData.name', isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.TASK_DETAIL],
            );
            let finalUserDetailNode = await this.neo4jService.createNode(
              { referenceId: '', isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_DETAIL],
            );

            await this.neo4jService.addRelations(
              finalCronJobNode.identity.low,
              parentAndChild[0].get('n').identity.low,
            );
            await this.neo4jService.addRelations(finalTaskDetailNode.identity.low, finalCronJobNode.identity.low);
            await this.neo4jService.addRelations(finalUserDetailNode.identity.low, finalCronJobNode.identity.low);

            console.log('cronjob created');
          }
        } else if (currentDate > end) {
          job.stop();
        }
      });

      this.schedulerRegistry.addCronJob(taskData.name + '_' + taskData.key, job);
      job.start();

      console.log(`Job ${taskData.name + '_' + taskData.key} added for every ${string}`);
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  // async whenServerStartCreateCronJobTasks(dataOfCronNode:any,dataOfTaskNode:any){
  //   try {
  //     // const {data}= dataOfTaskNode;
  //     // const {data}= dataOfCronNode;

  //   } catch (error) {
  //     throw new HttpException(error,500);
  //   }
  // }

  stopCronJob(jobName: string) {
    const job = this.schedulerRegistry.getCronJob(jobName);

    console.log(job.lastDate());
  }

  //@Cron('0 * * * * *')
  getCronJobs() {
    const jobs = this.schedulerRegistry.getCronJobs();
    // diff between dates
    const date = '2022-12-23 10:00:28';
    const start = moment(date, 'YYYY-MM-DD');
    const end = moment('2019-03-15 10:00:28', 'YYYY-MM-DD');

    //console.log(moment.duration(end.diff(start)).asDays());

    jobs.forEach((value, key, map) => {
      console.log('value:', value);
      console.log('key', key);
    });
  }

  // async createCronJobFromDetailsNode(cronId:number,cronLabels:string[]){

  //   try {
  //     const findCronjobChildren= await this.neo4jService.findChildrensByIdAndFilters(
  //       cronId,
  //       cronLabels,
  //       { isDeleted:false, isCanceled:false },
  //       [Neo4jLabelEnum.TASK_DETAIL],
  //       {isDeleted:false, isCanceled:false},
  //       RelationName.PARENT_OF,
  //       {isDeleted:false, isCanceled:false},
  //       1
  //     )

  //     let taskNode = await this.neo4jService.createNode(findCronjobChildren[0].get('children').properties,[Neo4jLabelEnum.TASK])

  //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //       taskNode.identity.low,
  //       taskNode.labels,
  //       {isDeleted:false, isCanceled:false},
  //       cronId,
  //       cronLabels,
  //       {isDeleted:false, isCanceled:false},
  //       "CREATED_FROM_CRONJOB",// değişecek
  //       {isDeleted:false, isCanceled:false},
  //     );

  //     console.log("task oluşturldu",taskNode.identity.low);
  //   } catch (error) {
  //     throw new HttpException(error,500);
  //   }
  // }

  // async runCronJobWithDateRange(startDate, endDate, recurringUnit, recurringValue) {
  //   const cronExpression = this.convertToRecurringCron(startDate, recurringUnit, recurringValue);

  //   const start = moment(startDate);
  //   const end = moment(endDate);
  //   const duration = moment.duration(end.diff(start));
  //   const daysDiff = duration.asDays();

  //   const job = new CronJob(cronExpression, async () => {
  //     const currentDate = moment();
  //     const diff = moment.duration(currentDate.diff(start)).asDays();

  //     if (diff >= 0 && diff <= daysDiff) {
  //       console.log(`Cron job is running. Current date: ${currentDate.format()}`);

  //       const parentAndChild= await this.neo4jService.findChildrensByLabelsAndFilters(
  //         [Neo4jLabelEnum.CRONJOBS],{realm:"IFM",isDeleted:false, isCanceled:false},
  //         [Neo4jLabelEnum.CRONJOB],{isDeleted:false, isCanceled:false,name:"jobName"},
  //         RelationName.PARENT_OF, {isDeleted:false, isCanceled:false},
  //         1);

  //         if(parentAndChild.length > 0){

  //           await this.createCronJobFromDetailsNode(
  //             parentAndChild[0].get('children').identity.low,
  //             parentAndChild[0].get('children').labels);

  //           const findCronjobChildren= await this.neo4jService.findChildrensByIdAndFilters(
  //             parentAndChild[0].get('children').identity.low,
  //             parentAndChild[0].get('children').labels,
  //             { isDeleted:false, isCanceled:false },
  //             [Neo4jLabelEnum.TASK_DETAIL],
  //             {isDeleted:false, isCanceled:false},
  //             RelationName.PARENT_OF,
  //             {isDeleted:false, isCanceled:false},
  //             1
  //           );

  //           let taskNode = await this.neo4jService.createNode(findCronjobChildren[0].get('children').properties,[Neo4jLabelEnum.TASK]);

  //           await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //             taskNode.identity.low,
  //             taskNode.labels,
  //             {isDeleted:false, isCanceled:false},
  //             parentAndChild[0].get('children').identity.low,
  //             parentAndChild[0].get('children').labels,
  //             {isDeleted:false, isCanceled:false},
  //             "CREATED_FROM_CRONJOB",// değişecek
  //             {isDeleted:false, isCanceled:false},
  //           );

  //            console.log("task oluşturuldu",taskNode.identity.low);

  //         }
  //         else {

  //           let finalCronJobNode = await this.neo4jService.createNode({cronValue:cronExpression,name:"jobName",isDeleted:false, isCanceled:false},[Neo4jLabelEnum.CRONJOB]);
  //           let finalTaskDetailNode = await this.neo4jService.createNode({name:"taskData.name",isDeleted:false, isCanceled:false},[Neo4jLabelEnum.TASK_DETAIL]);
  //           let finalUserDetailNode = await this.neo4jService.createNode({referenceId:"",isDeleted:false, isCanceled:false},[Neo4jLabelEnum.USER_DETAIL]);

  //           await this.neo4jService.addRelations(finalCronJobNode.identity.low, parentAndChild[0].get('n').identity.low);
  //           await this.neo4jService.addRelations(finalTaskDetailNode.identity.low, finalCronJobNode.identity.low);
  //           await this.neo4jService.addRelations(finalUserDetailNode.identity.low, finalCronJobNode.identity.low);

  //           console.log("cronjob oluşturuldu")
  //         }

  //     }

  //     if (currentDate > end) {

  //       job.stop();
  //     }
  //   });

  //   this.schedulerRegistry.addCronJob("tekil bir cron ismi", job);
  //   job.start();
  //   console.log(`Cron job started. Running between ${start.format()} and ${end.format()}`);
  // }

  //? new
  // convertToRecurringCron(dateString:string, recurringUnit:RecurringUnit, recurringValue:string) {

  //   const date = moment(dateString).subtract(1, 'day');

  //   const minute = date.minutes();
  //   const hour = date.hours();
  //   const dayOfMonth = date.date();
  //   const month = date.month();
  //   const dayOfWeek = date.isoWeekday();

  //   let cronExpression = `${minute} ${hour}`;

  //   switch (recurringUnit) {
  //     case RecurringUnit.Day:
  //       cronExpression += ` */${recurringValue} * * *`;
  //       break;
  //     case RecurringUnit.Month:
  //       cronExpression += ` ${dayOfMonth} */${recurringValue} * *`;
  //       break;
  //     default:
  //       throw new Error(`Invalid recurring unit: ${recurringUnit}`);
  //   }

  //   cronParser.parseExpression(cronExpression);
  //   return cronExpression;
  // }

  // convertToCron(dateString:string) {
  //   const date = moment(dateString);

  //   const minute = date.minutes();
  //   const hour = date.hours();
  //   const dayOfMonth = date.date();
  //   const month = date.month();
  //   //const dayOfWeek = date.isoWeekday();

  //   return `${minute} ${hour} ${dayOfMonth} ${month} *`;
  // }

  convertToRecurringCron(dateString: string, recurringUnit: RecurringUnit, recurringValue: string) {
    const date = moment(dateString);

    //const date = moment(dateString).subtract(1, 'day');

    const minute = date.minutes();
    const hour = date.hours();
    const dayOfMonth = date.date();
    const month = date.month();
    const dayOfWeek = date.isoWeekday();

    let cronExpression = `${minute} ${hour}`;
    let cronExpression2 = ``;

    // Calculate cron expression based on recurring unit and value
    switch (recurringUnit) {
      case RecurringUnit.Minute:
        cronExpression2 += `*/${recurringValue} * * * *`;
        break;
      case RecurringUnit.Hour:
        cronExpression2 += `${minute} */${recurringValue} * * *`;
        break;
      case RecurringUnit.Day:
        cronExpression += ` */${recurringValue} * *`;
        break;
      // case 'week':
      //   cronExpression += ` * * */${recurringValue} ${dayOfWeek}`;
      //   break;
      case RecurringUnit.Month:
        cronExpression += ` ${dayOfMonth} */${recurringValue} *`;
        break;
      default:
        throw new Error(`Invalid recurring unit: ${recurringUnit}`);
    }

    // Validate the cron expression to ensure it's valid
    cronParser.parseExpression(cronExpression2);

    return cronExpression2;
  }

  async serviceUser() {
    try {
    } catch (error) {}
  }
}
