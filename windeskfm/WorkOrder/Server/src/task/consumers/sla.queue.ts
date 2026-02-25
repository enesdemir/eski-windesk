import { Processor, Process } from '@nestjs/bull';
import { Queues } from 'src/common/const/queue.enum';
import { TaskServiceV2 } from '../service/V2/task.service';
import { TaskOGMService } from '../service/V1/task.ogm.service';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { WorkSpaceService } from 'src/workspace/workSpace.service';
import { ConfigService } from '@nestjs/config';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { RedisService } from 'src/redis/service/redis.service';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { forwardRef, Inject, Logger } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Processor(Queues.SLA_ESCALATION)
export class SlaProcessor {
  private readonly logger = new Logger(SlaProcessor.name);

  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    private readonly taskService: TaskServiceV2,
    private readonly taskOGMService: TaskOGMService,
    private readonly workSpaceService: WorkSpaceService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpRequestHandler,
    private readonly redisService: RedisService,
    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,

  ) {}

  private readonly ttlSeconds: number = 60*60

  @Process()
  async nextState(job: any) {
    const jobId = job?.id;
    this.logger.log(`[Job ${jobId}] Starting SLA escalation process`);
    
    try {
      const { idLabels}  = job.data;
      this.logger.debug(`[Job ${jobId}] Job data received:`, JSON.stringify({ idLabels }));
      
      this.logger.log(`[Job ${jobId}] Handling user login for systemuser2`);
      await this.taskOGMService.handleUserLogin('systemuser2')
 
      this.logger.log(`[Job ${jobId}] Fetching auth tokens from cache`);
      const authToken = await this.cacheManager.get(`KC_TOKEN_systemuser2`);
      const authUserId = await this.cacheManager.get('KC_USER_ID_systemuser2');
      const language = await this.cacheManager.get('KC_USER_LANGUAGE_systemuser2');
      const realm = await this.configService.get('KEYCLOAK_REALM');
      
      this.logger.debug(`[Job ${jobId}] Auth details - userId: ${authUserId}, realm: ${realm}, language: ${language}, hasToken: ${!!authToken}`);

      const header = {
          authorization: authToken,
          user: { id: authUserId },
          language: language,
          realm,
      };
      
      this.logger.log(`[Job ${jobId}] Header constructed successfully`);
     
  
      this.logger.log(`[Job ${jobId}] Fetching task state - taskId: ${idLabels?.identifier}, stateId: ${idLabels?.identifier_target_target_target}`);
      const task = await this.taskOGMService.getTaskStateCase(header,idLabels?.identifier, idLabels?.identifier_target_target_target);
      
      this.logger.debug(`[Job ${jobId}] Task fetched successfully:`, JSON.stringify({
        hasCurrentState: !!task?.workSpaceCurrrentStateConnection?.edges?.[0],
        hasAssignedUser: !!task?.workSpaceCurrrentStateConnection?.edges?.[0]?.hasAssignedToUser
      }));

      const currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
      this.logger.debug(`[Job ${jobId}] Current UTC time: ${currentDateTimeAsUTCStr}`);

      const redisKey = `manual_stateChange_${idLabels?.identifier}_${idLabels?.identifier_target_target_target}`;
      const manual_stateChange = await this.redisService.get(redisKey);
      this.logger.log(`[Job ${jobId}] Manual state change check - key: ${redisKey}, value: ${manual_stateChange}`);
      
      if (!manual_stateChange) {
        this.logger.log(`[Job ${jobId}] No manual state change detected, proceeding with escalation`);
        
        const escalationRedisKey = `escalation_stateChange_${idLabels?.identifier}_${idLabels?.identifier_target_target_target}`;
        let redisTime =  await this.redisService.get(escalationRedisKey);
        this.logger.debug(`[Job ${jobId}] Escalation time from Redis - key: ${escalationRedisKey}, value: ${redisTime}`);
        
        if (!redisTime || redisTime == '') {
          this.logger.log(`[Job ${jobId}] Setting new escalation time in Redis`);
          await this.redisService.setWithExpiry(escalationRedisKey,
          currentDateTimeAsUTCStr,
          this.ttlSeconds);
          this.logger.log(`[Job ${jobId}] Escalation time set with TTL: ${this.ttlSeconds} seconds`);
        } else {
          this.logger.log(`[Job ${jobId}] Escalation time already exists: ${redisTime}`);
        }
        
        if (task?.workSpaceCurrrentStateConnection?.edges[0].hasAssignedToUser) {
          this.logger.log(`[Job ${jobId}] Task already has assigned user, updating status`);
          idLabels.boolean1 = true;
         
          if (authUserId.toString()  != 
              task?.workSpaceCurrrentStateConnection?.edges?.[0]?.node?.assignedUserConnection?.edges?.[0]?.node?.referenceId) {
               const body =   { 
                identifier: idLabels?.identifier,
                identifier_target: idLabels?.identifier_target_target_target,
                identifier_other: authUserId.toString(),
                label: [
                  "Task"
                ],
              }

                  await this.taskService.assignUserToTaskState(body, header);

                  const updateStatuPayload = new IdentifierLabelDto();
                  updateStatuPayload.identifier = idLabels?.identifier;
                  updateStatuPayload.identifier_target = idLabels?.identifier_target;
                  updateStatuPayload.identifier_target_target_target =idLabels?.identifier_target_target_target;
                  updateStatuPayload.boolean1 = true;
                  
                  await this.taskService.updateStatu(updateStatuPayload, header);
          

              


              } else {
                 this.logger.debug(`[Job ${jobId}] Calling updateStatu with idLabels:`, JSON.stringify(idLabels));
                await this.taskService.updateStatu(idLabels, header);
                this.logger.log(`[Job ${jobId}] Status updated successfully for task with assigned user`);
              }
          
           
          
        } 
        else if (!task.workSpaceCurrrentStateConnection.edges[0].hasAssignedToUser) {
          this.logger.log(`[Job ${jobId}] Task does not have assigned user, proceeding with user assignment`);
         
          
          const assignToUserPayload = new IdentifierLabelDto();
          assignToUserPayload.identifier = idLabels?.identifier;
          assignToUserPayload.identifier_target = idLabels?.identifier_target_target_target;
          assignToUserPayload.identifier_target_target = authUserId?.toString();
          
          this.logger.debug(`[Job ${jobId}] Assign user payload:`, JSON.stringify(assignToUserPayload));


          this.logger.log(`[Job ${jobId}] Assigning user ${authUserId} to task state`);
          await this.taskService.assignUserToTaskState(assignToUserPayload, header);
          this.logger.log(`[Job ${jobId}] User assigned successfully`);

          const updateStatuPayload = new IdentifierLabelDto();
          updateStatuPayload.identifier = assignToUserPayload?.identifier;
          updateStatuPayload.identifier_target = idLabels?.identifier_target;
          updateStatuPayload.identifier_target_target_target =idLabels?.identifier_target_target_target;
          updateStatuPayload.boolean1 = true;

          this.logger.debug(`[Job ${jobId}] Update status payload:`, JSON.stringify(updateStatuPayload));



          this.logger.log(`[Job ${jobId}] Updating task status after user assignment`);
          await this.taskService.updateStatu(updateStatuPayload, header);
          this.logger.log(`[Job ${jobId}] Status updated successfully after user assignment`);
         
          
         } 
        } else {
        this.logger.log(`[Job ${jobId}] Manual state change detected, skipping escalation process`);
      }

      this.logger.log(`[Job ${jobId}] SLA escalation process completed successfully`);
      }
   catch (error) {
      this.logger.error(`[Job ${jobId}] Error in SLA escalation process:`, error);
      this.logger.error(`[Job ${jobId}] Error stack:`, error.stack);
      this.logger.error(`[Job ${jobId}] Error details:`, JSON.stringify({
        message: error.message,
        name: error.name,
        jobData: job?.data
      }));
      //throw error;
    }
  }
}
