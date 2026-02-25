import { Inject, Injectable, OnApplicationBootstrap, forwardRef } from '@nestjs/common';
import { Cron, CronExpression, SchedulerRegistry } from '@nestjs/schedule';
import { RepositoryEnums } from '../common/const/repository.enum';
import { CronRepoInterface } from './cron.interface';
import { ServiceAccountService } from 'src/users/services/service.account.service';
import { ConfigService } from '@nestjs/config';
import { UserService } from 'src/users/services/users.service';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { RedisService } from 'src/redis/service/redis.service';
import { v4 as uuidv4 } from 'uuid';
// import { FeatureFlagService } from '@signumtte/flag-sdk/dist/feature-flag.service';

@Injectable()
export class CronService implements OnApplicationBootstrap {
  constructor(
    @Inject(RepositoryEnums.CRON)
    private readonly cronRepository: CronRepoInterface,
    @Inject(forwardRef(() => ServiceAccountService))
    private readonly serviceAccountService: ServiceAccountService,
    private readonly configService: ConfigService,
    @InjectQueue('cron-jobs') private cronJobsQueue: Queue,
    private readonly redisService: RedisService
    // private readonly featureFlagService: FeatureFlagService,
  
  ) {}

  async onApplicationBootstrap() {
    console.log('Cron service started with Bull Queue support');
  }

  // Distributed lock helper method
  private async acquireLock(lockKey: string, ttlSeconds: number = 30): Promise<boolean> {
    try {
      const lockValue = uuidv4();
      // Redis SET NX EX komutu ile atomic lock acquisition
      const lockAcquired = await this.redisService.setWithExpiryNX(lockKey, lockValue, ttlSeconds);
      return lockAcquired;
    } catch (error) {
      console.log(`Failed to acquire lock for ${lockKey}:`, error);
      return false;
    }
  }

  private async releaseLock(lockKey: string): Promise<void> {
    try {
      await this.redisService.delete(lockKey);
    } catch (error) {
      console.log(`Failed to release lock for ${lockKey}:`, error);
    }
  }

  addNewJob(jobName: string, time: string) {
    return this.cronRepository.addNewJob(jobName, time);
  }

  stopCronJob(jobName: string) {
    return this.cronRepository.stopCronJob(jobName);
  }

  getCronJobs() {
    return this.cronRepository.getCronJobs();
  }

  // Her 2 dakikada bir create users job'ını queue'ya ekle
  @Cron('0 */10 * * * *')
  async scheduleCreateUsers() {
    const lockKey = 'cron:create-users:lock';
    
    try {
      // Distributed lock kontrolü
      const lockAcquired = await this.acquireLock(lockKey, 30);
      if (!lockAcquired) {
        console.log('Create users job lock not acquired, skipping...');
        return;
      }

      await this.cronJobsQueue.add('create-users-job', {}, {
        removeOnComplete: 10,
        removeOnFail: 5,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        jobId: `create-users-${uuidv4()}`, // Unique job ID with UUID
      });
      console.log('Create users job scheduled');
    } catch (error) {
      console.error('Failed to schedule create users job:', error);
    } finally {
      // Lock'u serbest bırak
      await this.releaseLock(lockKey);
    }
  }

  
    
  // @Cron('0 0 */1 * * *')
  async dropDbConnections() { // temp fix for - alhakeem
    try {
    // if(this.featureFlagService.isFeatureEnabled('kill_db_connections'))
      return await this.cronRepository.dropDbConnections();
    }
    catch (error) {
      console.log("drop db connections error:",error);
    }
  }
  
  // Her 2 dakikada bir delete users job'ını queue'ya ekle
  @Cron('0 */2 * * * *')
  async scheduleDeleteUsers() {
    const lockKey = 'cron:delete-users:lock';
    try {
      // Distributed lock kontrolü
      const lockAcquired = await this.acquireLock(lockKey, 30);
      if (!lockAcquired) {
        console.log('Delete users job lock not acquired, skipping...');
        return;
      }

      await this.cronJobsQueue.add('delete-users-job', {}, {
        removeOnComplete: 10,
        removeOnFail: 5,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        jobId: `delete-users-${uuidv4()}`, // Unique job ID with UUID
      });
      console.log('Delete users job scheduled');
    } catch (error) {
      console.error('Failed to schedule delete users job:', error);
    } finally {
      // Lock'u serbest bırak
      await this.releaseLock(lockKey);
    }
  }

  // Her 8 dakikada bir create application groups job'ını queue'ya ekle
  @Cron('0 */8 * * * *')
  async scheduleCreateApplicationGroups() {
    const lockKey = 'cron:create-app-groups:lock';
    
    try {
      // Distributed lock kontrolü
      const lockAcquired = await this.acquireLock(lockKey, 30);
      if (!lockAcquired) {
        console.log('Create application groups job lock not acquired, skipping...');
        return;
      }

      await this.cronJobsQueue.add('create-application-groups-job', {}, {
        removeOnComplete: 10,
        removeOnFail: 5,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        jobId: `create-app-groups-${uuidv4()}`, // Unique job ID with UUID
      });
      console.log('Create application groups job scheduled');
    } catch (error) {
      console.error('Failed to schedule create application groups job:', error);
    } finally {
      // Lock'u serbest bırak
      await this.releaseLock(lockKey);
    }
  }

  // Her 10 dakikada bir create composite roles job'ını queue'ya ekle
  @Cron('0 */10 * * * *')
  async scheduleCreateCompositeRoles() {
    const lockKey = 'cron:create-composite-roles:lock';
    
    try {
      // Distributed lock kontrolü
      const lockAcquired = await this.
      acquireLock(lockKey, 30);
      if (!lockAcquired) {
        console.log('Create composite roles job lock not acquired, skipping...');
        return;
      }

      await this.cronJobsQueue.add('create-composite-roles-job', {}, {
        removeOnComplete: 10,
        removeOnFail: 5,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        jobId: `create-composite-roles-${uuidv4()}`, // Unique job ID with UUID
      });
      console.log('Create composite roles job scheduled');
    } catch (error) {
      console.error('Failed to schedule create composite roles job:', error);
    } finally {
      // Lock'u serbest bırak
      await this.releaseLock(lockKey);
    }
  }

  //@Cron('0 */12 * * *')
  reloginServiceAccount(){
    return this.serviceAccountService.login({realm: this.configService.get('KEYCLOAK_REALM')});
  }

  //@Cron('0 */10 * * * *')
   addServiceUser(){
      return this.cronRepository.addServiceUser();
    }
}
