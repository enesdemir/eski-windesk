import { Controller, Post, Body, Get, Param, Delete, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { FreeIPAService } from '../services/freeipa.service';
import { FreeIPAUserDto, FreeIPAUserUpdateDto } from '../dto/freeipa-user.dto';

/**
 * FreeIPA Controller for user management
 * Note: Add authentication guards as needed based on your security requirements
 */
@ApiTags('freeipa')
@Controller('freeipa')
@ApiBearerAuth()
export class FreeIPAController {
  private readonly logger = new Logger(FreeIPAController.name);

  constructor(private readonly freeIPAService: FreeIPAService) {}

  /**
   * Create a new user in FreeIPA
   */
  @Post('users')
  @ApiOperation({ summary: 'Create a new user in FreeIPA' })
  @ApiResponse({ status: 201, description: 'User created successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  async createUser(@Body() userData: FreeIPAUserDto) {
    this.logger.log(`Creating FreeIPA user: ${userData.uid}`);
    return await this.freeIPAService.createUser(userData);
  }

  /**
   * Update user additional fields in FreeIPA
   */
  @Post('users/update-fields')
  @ApiOperation({ summary: 'Update user additional fields in FreeIPA' })
  @ApiResponse({ status: 200, description: 'User updated successfully' })
  @ApiResponse({ status: 400, description: 'Bad Request' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  async updateUserFields(@Body() updateData: FreeIPAUserUpdateDto) {
    this.logger.log(`Updating FreeIPA user fields: ${updateData.uid}`);
    return await this.freeIPAService.updateUserAdditionalFields(updateData);
  }

  /**
   * Get user information from FreeIPA
   */
  @Get('users/:uid')
  @ApiOperation({ summary: 'Get user information from FreeIPA' })
  @ApiResponse({ status: 200, description: 'User information retrieved successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getUser(@Param('uid') uid: string) {
    this.logger.log(`Getting FreeIPA user: ${uid}`);
    return await this.freeIPAService.getUser(uid);
  }

  /**
   * Delete user from FreeIPA
   */
  @Delete('users/:uid')
  @ApiOperation({ summary: 'Delete user from FreeIPA' })
  @ApiResponse({ status: 200, description: 'User deleted successfully' })
  @ApiResponse({ status: 404, description: 'User not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 500, description: 'Internal Server Error' })
  async deleteUser(@Param('uid') uid: string) {
    this.logger.log(`Deleting FreeIPA user: ${uid}`);
    return await this.freeIPAService.deleteUser(uid);
  }
}
