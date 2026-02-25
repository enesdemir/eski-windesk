import { Process, Processor } from '@nestjs/bull';
import { Inject, Logger } from '@nestjs/common';
import { Job } from 'bull';
import { UserInput } from 'src/graphql/gql-types';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UserRepository } from '../repositories/user.repository';

export interface UserCreationJobData {
  userInput: UserInput;
  header: any;
  timestamp: number;
  tckn?: string; // Turkish Citizen ID number from employee
  employeeData?: any; // Additional employee data if needed
}

@Processor('user-creation')
export class UserCreationProcessor {
  private readonly logger = new Logger(UserCreationProcessor.name);

  constructor(
    @Inject(RepositoryEnums.USER)
    private readonly userRepository: UserRepository,
  ) {}

  @Process('delayed-user-creation')
  async handleDelayedUserCreation(job: Job<UserCreationJobData>) {
    this.logger.log(`Processing delayed user creation job ${job.id}`);
    this.logger.debug(`Job data: ${JSON.stringify(job.data)}`);
    
    try {
      const { userInput, header, timestamp, tckn, employeeData } = job.data;
      const delay = Date.now() - timestamp;
      
      this.logger.log(`Job was delayed for ${delay}ms (${Math.round(delay / 1000)}s)`);
      this.logger.log(`User data stored: Username=${userInput.username}, Email=${userInput.email}, TCKN=${tckn}`);
      
      // Find user by TCKN (username contains tckn)
      if (tckn) {
        this.logger.log(`Searching for user with TCKN: ${tckn}`);
        
        try {
          // Search for user where username contains the TCKN using OGM from repository
          const { realm } = header;
          const users = await this.userRepository.userModel.find({
            selectionSet: `{
              uid
              username
              referenceId
              firstName
              lastName
              email
            }`,
            where: {
              username_CONTAINS: tckn,
              isDeleted: false,
              usersParentOfConnection_SOME: {
                edge: {
                  isDeleted: false,
                },
                node: {
                  isDeleted: false,
                  realm,
                },
              },
            },
          });
          
          if (users && users.length > 0) {
            const user = users[0];
            this.logger.log(`Found user: ${user.username} (UID: ${user.uid}, ReferenceId: ${user.referenceId})`);
            
            // Prepare update data from the original userInput
            const updateData: any = {};
            
            // Map relevant fields that should be updated
            if (userInput.firstName) updateData.firstName = userInput.firstName;
            if (userInput.lastName) updateData.lastName = userInput.lastName;
            if (userInput.email) updateData.email = userInput.email;
            if (userInput.phone) updateData.phone = userInput.phone;
            if (userInput.company) updateData.company = userInput.company;
            if (userInput.department) updateData.department = userInput.department;
            if (userInput.jobTitle) updateData.jobTitle = userInput.jobTitle;
            if (userInput.language) updateData.language = userInput.language;
            if (userInput.timeZone) updateData.timeZone = userInput.timeZone;
            if (userInput.dateFormat) updateData.dateFormat = userInput.dateFormat;
            if (userInput.accessType) updateData.accessType = userInput.accessType;
            if (userInput.gender) updateData.gender = userInput.gender;
            if (userInput.employeeType) updateData.employeeType = userInput.employeeType;
            if (userInput.pid) updateData.pid = userInput.pid;
            if (userInput.imageUrl) updateData.imageUrl = userInput.imageUrl;
            
            // Handle request types (workspaces)
            if (userInput.workSpaces && userInput.workSpaces.length > 0) {
              this.logger.log(`Updating user workspaces: ${JSON.stringify(userInput.workSpaces)}`);
              
              // Update user workspace request types
              await this.userRepository.gqlUpdateUserWorkSpaceRequestType(
                user.referenceId,
                userInput.workSpaces,
                header
              );
              
              this.logger.log(`Successfully updated workspace request types for user: ${user.username}`);
            }
            
            // Update user details if there are fields to update
            if (Object.keys(updateData).length > 0) {
              this.logger.log(`Updating user details: ${JSON.stringify(updateData)}`);
              
              await this.userRepository.updateUser(
                user.referenceId,
                updateData,
                header
              );
              
              this.logger.log(`Successfully updated user details for: ${user.username}`);
            }
            
            // Store employee data if provided
            if (employeeData) {
              this.logger.log(`Employee data received: ${JSON.stringify(employeeData)}`);
              // You can add additional employee-specific processing here if needed
            }
            
            return {
              success: true,
              username: user.username,
              userId: user.referenceId,
              processedAt: new Date().toISOString(),
              message: 'User found and updated successfully',
              updatedFields: Object.keys(updateData),
              workspacesUpdated: userInput.workSpaces ? userInput.workSpaces.length : 0,
            };
          } else {
            this.logger.warn(`No user found with TCKN: ${tckn}`);
            return {
              success: false,
              tckn: tckn,
              processedAt: new Date().toISOString(),
              message: 'User not found with provided TCKN',
            };
          }
        } catch (searchError) {
          this.logger.error(`Error searching for user with TCKN ${tckn}: ${searchError.message}`, searchError.stack);
          throw searchError;
        }
      } else {
        this.logger.warn('No TCKN provided in job data');
        return {
          success: false,
          processedAt: new Date().toISOString(),
          message: 'No TCKN provided to search for user',
        };
      }
    } catch (error) {
      this.logger.error(`Failed to process delayed user creation: ${error.message}`, error.stack);
      throw error; // This will mark the job as failed and potentially retry
    }
  }
}
