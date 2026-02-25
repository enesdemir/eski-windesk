import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { JobApplicationRepository } from '../repositories/job-application.repository';
import { GraphQLClientService } from './graphql-client.service';
import { JobApplicationMapperService } from './job-application-mapper.service';
import { DocumentUploadService } from './document-upload.service';
import { CreateJobApplicationDto } from '../dto/create-job-application.dto';
import { UpdateJobApplicationDto } from '../dto/update-job-application.dto';

export interface CreateApplicationResult {
  success: boolean;
  data?: {
    applicationUid: string;
    applicantUid: string;
    message: string;
    documentUploadResults?: { filename: string; success: boolean; error?: string }[];
  };
  error?: string;
}

export interface UpdateApplicationResult {
  success: boolean;
  data?: {
    applicationUid: string;
    message: string;
  };
  error?: string;
}

@Injectable()
export class JobApplicationService {
  constructor(
    @Inject(RepositoryEnums.JOB_APPLICATION)
    private readonly repo: JobApplicationRepository,
    private readonly graphqlClientService: GraphQLClientService,
    private readonly mapperService: JobApplicationMapperService,
    private readonly documentUploadService: DocumentUploadService,
  ) {}

  /**
   * Create a new job application with applicant data
   */
  async create(dto: CreateJobApplicationDto, authToken?: string): Promise<CreateApplicationResult> {
    // Set auth token if provided
    if (authToken) {
      this.graphqlClientService.setAuthToken(authToken);
    }

    // Validate documents if provided (optional - just log warning)
    if (dto.documents && dto.documents.length > 0) {
      const validation = this.documentUploadService.validateRequiredDocuments(dto.documents);
      if (!validation.isValid) {
        console.warn(
          `Required documents missing: ${validation.missingTypes.join(', ')}, but continuing with application creation`,
        );
      }
    }

    // Build applicant input for GraphQL
    const applicantInput = this.mapperService.buildApplicantInput(dto);

    // Create applicant via GraphQL mutation
    const result = await this.graphqlClientService.createApplicant(applicantInput);

    const applicantUid = result?.createApplicants?.applicants?.[0]?.uid;
    const applicationUid = result?.createApplicants?.applicants?.[0]?.applications?.[0]?.uid;

    if (!applicationUid) {
      return {
        success: false,
        error: 'Failed to create application - no application UID returned',
      };
    }

    // Link application with default stage flow
    try {
      const defaultStageFlow = await this.getDefaultStageFlow();
      if (defaultStageFlow?.uid) {
        await this.createApplicationWithStageFlow(applicationUid, defaultStageFlow.uid);
      }
    } catch (error) {
      console.warn('Failed to link stage flow:', error);
      // Don't fail the entire request if stage flow linking fails
    }

    // Upload documents if provided
    let documentUploadResults: { filename: string; success: boolean; error?: string }[] | undefined;
    if (dto.documents && dto.documents.length > 0) {
      documentUploadResults = await this.documentUploadService.uploadDocuments(applicationUid, dto.documents);
    }

    return {
      success: true,
      data: {
        applicationUid,
        applicantUid,
        message: 'Job application created successfully',
        documentUploadResults,
      },
    };
  }

  /**
   * Update an existing job application
   */
  async update(uid: string, dto: UpdateJobApplicationDto, authToken?: string): Promise<UpdateApplicationResult> {
    // Set auth token if provided
    if (authToken) {
      this.graphqlClientService.setAuthToken(authToken);
    }

    // Build update input
    const updateInput = this.mapperService.buildUpdateInput(dto);

    // Update via GraphQL mutation
    await this.graphqlClientService.updateApplication({ uid }, updateInput);

    return {
      success: true,
      data: {
        applicationUid: uid,
        message: 'Job application updated successfully',
      },
    };
  }

  /**
   * Get the default stage flow
   */
  async getDefaultStageFlow(): Promise<any> {
    const stageFlows = await this.getStageFlows();
    return stageFlows.find((flow: any) => flow.isDefault) || stageFlows[0];
  }

  // ==================== Repository Methods ====================

  async createApplicationWithStages(args: {
    applicationId: string;
    middleStages?: any[];
    firstStageName?: string;
    lastStageName?: string;
  }) {
    return this.repo.createApplicationWithStages(args);
  }

  async addIntermediateStage(args: any) {
    return this.repo.addIntermediateStage(args);
  }

  async approveStage(args: any) {
    return this.repo.approveStage(args);
  }

  async getApplicationStages(applicationId: string) {
    return this.repo.getApplicationStages(applicationId);
  }

  async getMyPendingStages(reviewerId: string) {
    return this.repo.getMyPendingStages(reviewerId);
  }

  async assignReviewersToStage(args: { stageId: string; reviewers: any[] }) {
    return this.repo.assignReviewersToStage(args);
  }

  async removeReviewerFromStage(args: { stageId: string; reviewerId: string }) {
    return this.repo.removeReviewerFromStage(args);
  }

  async updateStageReviewers(args: { stageId: string; reviewers: any[] }) {
    return this.repo.updateStageReviewers(args);
  }

  // StageFlow
  async createStageFlow(flow: any) {
    return this.repo.createStageFlow({ flow });
  }

  async updateStageFlow(stageFlowId: string, flow: any) {
    return this.repo.updateStageFlow({ stageFlowId, flow });
  }

  async addStageToFlow(stageFlowId: string, afterStageId: string, stage: any) {
    return this.repo.addStageToFlow({ stageFlowId, afterStageId, stage });
  }

  async updateStageTemplate(stageId: string, stage: any) {
    return this.repo.updateStageTemplate({ stageId, stage });
  }

  async removeStageFromFlow(stageFlowId: string, stageId: string) {
    return this.repo.removeStageFromFlow({ stageFlowId, stageId });
  }

  async getStageFlows() {
    return this.repo.getStageFlows();
  }

  async getStageFlowStages(stageFlowId: string) {
    return this.repo.getStageFlowStages(stageFlowId);
  }

  async createApplicationWithStageFlow(applicationId: string, stageFlowId: string) {
    return this.repo.createApplicationWithStageFlow({ applicationId, stageFlowId });
  }

  async getApplicationStageHistory(applicationId: string) {
    return this.repo.getApplicationStageHistory(applicationId);
  }

  async deleteApplication(applicationId: string) {
    return this.repo.deleteApplication(applicationId);
  }
}
