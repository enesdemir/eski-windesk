import { Processor, Process } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { TaskOGMService } from '../service/V1/task.ogm.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';


@Processor(Queues.CREATE_TASK)
export class TaskProcessor {
  constructor(

    private readonly taskOGMService: TaskOGMService,
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
    private configService: ConfigService

  ) {}

  @Process()
  async createTask(job: any) {
    try {
      const { createTaskInput1, header: originalHeader }  = job.data;

      const token = await this.taskOGMService.handleUserLoginNew();
      const authToken = await this.cacheManager.get(`KC_TOKEN`);
      const authUserId = await this.cacheManager.get('KC_USER_ID');
      const language = await this.cacheManager.get('KC_USER_LANGUAGE');
      const realm = await this.configService.get('KEYCLOAK_REALM');
      const header = {
          authorization: authToken,
          user: { id: authUserId },
          language: language,
          realm,
      };
      
      // Preserve workspaceid from the original header if it exists
      if (originalHeader?.workspaceid) {
        (header as any).workspaceid = originalHeader.workspaceid;
      }
      
      const task = await this.taskOGMService.createTaskWithOGM(createTaskInput1, header);
    }
   catch (error) {
      //throw error;
      console.log(error)
    }
  }
}
