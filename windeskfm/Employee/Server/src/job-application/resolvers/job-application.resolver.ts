import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { JobApplicationService } from '../services/job-application.service';

@Resolver('JobApplication')
export class JobApplicationResolver {
  constructor(private readonly service: JobApplicationService) {}

  @Mutation('createApplicationWithStages')
  async createApplicationWithStages(
    @Args('applicationId') applicationId: string,
    @Args('middleStages') middleStages,
    @Args('firstStageName') firstStageName: string,
    @Args('lastStageName') lastStageName: string,
    @Context() context,
  ) {
    return this.service.createApplicationWithStages({ applicationId, middleStages, firstStageName, lastStageName });
  }

  @Mutation('addIntermediateStage')
  async addIntermediateStage(
    @Args('applicationId') applicationId: string,
    @Args('afterStageId') afterStageId: string,
    @Args('stage') stage,
    @Context() context,
  ) {
    return this.service.addIntermediateStage({ applicationId, afterStageId, stage });
  }

  @Mutation('approveStage')
  async approveStage(
    @Args('stageId') stageId: string,
    @Args('reviewerId') reviewerId: string,
    @Args('decision') decision: string,
    @Args('comments') comments: string,
    @Args('score') score: number,
    @Context() context,
  ) {
    return this.service.approveStage({ stageId, reviewerId, decision, comments, score });
  }

  @Query('getApplicationStages')
  async getApplicationStages(@Args('applicationId') applicationId: string) {
    return this.service.getApplicationStages(applicationId);
  }

  @Query('getApplicationStageHistory')
  async getApplicationStageHistory(@Args('applicationId') applicationId: string) {
    return this.service.getApplicationStageHistory(applicationId);
  }

  @Query('getMyPendingStages')
  async getMyPendingStages(@Args('reviewerId') reviewerId: string) {
    return this.service.getMyPendingStages(reviewerId);
  }

  @Mutation('assignReviewersToStage')
  async assignReviewersToStage(
    @Args('stageId') stageId: string,
    @Args('reviewers') reviewers: any[],
    @Context() context,
  ) {
    return this.service.assignReviewersToStage({ stageId, reviewers });
  }

  @Mutation('removeReviewerFromStage')
  async removeReviewerFromStage(
    @Args('stageId') stageId: string,
    @Args('reviewerId') reviewerId: string,
    @Context() context,
  ) {
    return this.service.removeReviewerFromStage({ stageId, reviewerId });
  }

  @Mutation('updateStageReviewers')
  async updateStageReviewers(
    @Args('stageId') stageId: string,
    @Args('reviewers') reviewers: any[],
    @Context() context,
  ) {
    return this.service.updateStageReviewers({ stageId, reviewers });
  }

  // StageFlow
  @Mutation('createStageFlow')
  async createStageFlow(@Args('flow') flow) {
    return this.service.createStageFlow(flow);
  }

  @Mutation('updateStageFlow')
  async updateStageFlow(@Args('stageFlowId') stageFlowId: string, @Args('flow') flow) {
    return this.service.updateStageFlow(stageFlowId, flow);
  }

  @Mutation('addStageToFlow')
  async addStageToFlow(
    @Args('stageFlowId') stageFlowId: string,
    @Args('afterStageId') afterStageId: string,
    @Args('stage') stage,
  ) {
    return this.service.addStageToFlow(stageFlowId, afterStageId, stage);
  }

  @Mutation('updateStageTemplate')
  async updateStageTemplate(@Args('stageId') stageId: string, @Args('stage') stage) {
    return this.service.updateStageTemplate(stageId, stage);
  }

  @Mutation('removeStageFromFlow')
  async removeStageFromFlow(@Args('stageFlowId') stageFlowId: string, @Args('stageId') stageId: string) {
    return this.service.removeStageFromFlow(stageFlowId, stageId);
  }

  @Mutation('createApplicationWithStageFlow')
  async createApplicationWithStageFlow(
    @Args('applicationId') applicationId: string,
    @Args('stageFlowId') stageFlowId: string,
  ) {
    return this.service.createApplicationWithStageFlow(applicationId, stageFlowId);
  }

  @Query('getStageFlows')
  async getStageFlows() {
    return this.service.getStageFlows();
  }

  @Query('getStageFlowStages')
  async getStageFlowStages(@Args('stageFlowId') stageFlowId: string) {
    return this.service.getStageFlowStages(stageFlowId);
  }

  @Mutation('deleteApplication')
  async deleteApplication(@Args('applicationId') applicationId: string) {
    return this.service.deleteApplication(applicationId);
  }
}
