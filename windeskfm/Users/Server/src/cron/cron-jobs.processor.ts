import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { Injectable } from '@nestjs/common';
import { CronRepoInterface } from './cron.interface';
import { RepositoryEnums } from '../common/const/repository.enum';
import { Inject } from '@nestjs/common';

@Injectable()
@Processor('cron-jobs')
export class CronJobsProcessor {
  constructor(
    @Inject(RepositoryEnums.CRON)
    private readonly cronRepository: CronRepoInterface,
  ) {}

  @Process('create-users-job')
  async handleCreateUsers(job: Job) {
    try {
      console.log('Processing create users job:', job.id);
      
      // Aynı job type'ının başka bir instance'da çalışıp çalışmadığını kontrol et
      const activeJobs = await job.queue.getActive();
      const sameJobRunning = activeJobs.some(activeJob => 
        activeJob.id !== job.id && 
        activeJob.name === 'create-users-job'
      );
      
      if (sameJobRunning) {
        console.log('Create users job already running, skipping...');
        return;
      }

      console.log('Starting create users job...');
      const result = await this.cronRepository.createUsers();
      console.log('Create users job completed successfully');
      return result;
    } catch (error) {
      console.error('Create users job error:', error);
    }
  }

  @Process('delete-users-job')
  async handleDeleteUsers(job: Job) {
    try {
      console.log('Processing delete users job:', job.id);
      
      // Aynı job type'ının başka bir instance'da çalışıp çalışmadığını kontrol et
      const activeJobs = await job.queue.getActive();
      const sameJobRunning = activeJobs.some(activeJob => 
        activeJob.id !== job.id && 
        activeJob.name === 'delete-users-job'
      );
      
      if (sameJobRunning) {
        console.log('Delete users job already running, skipping...');
        return;
      }

      console.log('Starting delete users job...');
      const result = await this.cronRepository.deleteUsers();
      console.log('Delete users job completed successfully');
      return result;
    } catch (error) {
      console.error('Delete users job error:', error);
    }
  }

  @Process('create-application-groups-job')
  async handleCreateApplicationGroups(job: Job) {
    try {
      console.log('Processing create application groups job:', job.id);
      
      // Aynı job type'ının başka bir instance'da çalışıp çalışmadığını kontrol et
      const activeJobs = await job.queue.getActive();
      const sameJobRunning = activeJobs.some(activeJob => 
        activeJob.id !== job.id && 
        activeJob.name === 'create-application-groups-job'
      );
      
      if (sameJobRunning) {
        console.log('Create application groups job already running, skipping...');
        return;
      }

      console.log('Starting create application groups job...');
      const result = await this.cronRepository.createApplicationGroups();
      console.log('Create application groups job completed successfully');
      return result;
    } catch (error) {
      console.error('Create application groups job error:', error);
    }
  }

  @Process('create-composite-roles-job')
  async handleCreateCompositeRoles(job: Job) {
    try {
      console.log('Processing create composite roles job:', job.id);
      
      // Aynı job type'ının başka bir instance'da çalışıp çalışmadığını kontrol et
      const activeJobs = await job.queue.getActive();
      const sameJobRunning = activeJobs.some(activeJob => 
        activeJob.id !== job.id && 
        activeJob.name === 'create-composite-roles-job'
      );
      
      if (sameJobRunning) {
        console.log('Create composite roles job already running, skipping...');
        return;
      }

      console.log('Starting create composite roles job...');
      const result = await this.cronRepository.createCompositeRoles();
      console.log('Create composite roles job completed successfully');
      return result;
    } catch (error) {
      console.error('Create composite roles job error:', error);
    }
  }
} 