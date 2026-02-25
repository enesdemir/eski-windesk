import { Controller, Post, Put, Body, Param, HttpException, HttpStatus, Headers, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { JobApplicationService } from '../services/job-application.service';
import { CreateJobApplicationDto } from '../dto/create-job-application.dto';
import { UpdateJobApplicationDto } from '../dto/update-job-application.dto';

/**
 * Controller for Job Application REST API endpoints
 * Handles HTTP layer only - business logic is delegated to services
 */
@ApiTags('Job Application')
@ApiBearerAuth('JWT-auth')
@Controller('job-application')
export class JobApplicationController {
  constructor(private readonly jobApplicationService: JobApplicationService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create new job application' })
  @ApiResponse({ status: 201, description: 'Application created successfully' })
  @ApiResponse({ status: 400, description: 'Bad request - validation failed' })
  async createApplication(@Body() createDto: CreateJobApplicationDto, @Headers() headers: any, @Req() req: any) {
    try {
      // Extract auth token from request headers
      const authToken = headers.authorization || req.headers?.authorization;

      // Delegate to service
      const result = await this.jobApplicationService.create(createDto, authToken);

      if (!result.success) {
        throw new HttpException(result.error || 'Failed to create job application', HttpStatus.BAD_REQUEST);
      }

      return result;
    } catch (error) {
      console.error('Error creating job application:', error);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(`Failed to create job application: ${error.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Put('update/:uid')
  @ApiOperation({ summary: 'Update existing job application' })
  @ApiParam({ name: 'uid', description: 'Application UID' })
  @ApiResponse({ status: 200, description: 'Application updated successfully' })
  @ApiResponse({ status: 404, description: 'Application not found' })
  async updateApplication(
    @Param('uid') uid: string,
    @Body() updateDto: UpdateJobApplicationDto,
    @Headers() headers: any,
    @Req() req: any,
  ) {
    try {
      // Extract auth token from request headers
      const authToken = headers.authorization || req.headers?.authorization;

      // Delegate to service
      const result = await this.jobApplicationService.update(uid, updateDto, authToken);

      if (!result.success) {
        throw new HttpException(result.error || 'Failed to update job application', HttpStatus.BAD_REQUEST);
      }

      return result;
    } catch (error) {
      console.error('Error updating job application:', error);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(`Failed to update job application: ${error.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
