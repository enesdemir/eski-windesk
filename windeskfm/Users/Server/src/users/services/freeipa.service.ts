import { Injectable, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { FreeIPAUserDto, FreeIPAUserUpdateDto } from '../dto/freeipa-user.dto';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import axios, { AxiosInstance } from 'axios';
import * as https from 'https';

/**
 * FreeIPA Service for user creation and management
 */
@Injectable()
export class FreeIPAService {
  private readonly logger = new Logger(FreeIPAService.name);
  private readonly freeIPAHost: string;
  private readonly freeIPAUsername: string;
  private readonly freeIPAPassword: string;
  private readonly freeIPAAPIVersion: string;
  private readonly SMS_URL: string;
  private readonly N8N_URL: string;
  private axiosInstance: AxiosInstance;
  private sessionCookie: string | null = null;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpRequestHandler: HttpRequestHandler,
    private readonly kafkaService: NestKafkaService,
  ) {
    this.freeIPAHost = this.configService.get<string>('FREEIPA_HOST', 'https://freeipa-15.kutahyash.local');
    this.freeIPAUsername = this.configService.get<string>('FREEIPA_USERNAME', 'signum-mym');
    this.freeIPAPassword = this.configService.get<string>('FREEIPA_PASSWORD');
    this.freeIPAAPIVersion = this.configService.get<string>('FREEIPA_API_VERSION', '2.254');
    this.SMS_URL = this.configService.get<string>('NEW_USER_SMS_URL');
    this.N8N_URL = this.configService.get<string>('N8N_URL');
    // Create axios instance with self-signed certificate acceptance
    this.axiosInstance = axios.create({
      httpsAgent: new https.Agent({
        rejectUnauthorized: false, // Accept self-signed certificates
      }),
    });
  }

  /**
   * Authenticate with FreeIPA and get session cookie
   * Step 0: Prerequisite - Get Cookie
   */
  private async authenticate(): Promise<void> {
    try {
      const loginUrl = `${this.freeIPAHost}/ipa/session/login_password`;
      this.logger.log('Authenticating with FreeIPA...');
      this.logger.debug(`Login URL: ${loginUrl}`);
      const formData = new URLSearchParams();
      formData.append('user', this.freeIPAUsername);
      formData.append('password', this.freeIPAPassword);
      this.logger.debug(`user: ${this.freeIPAUsername}`);
      this.logger.debug(`password: ${this.freeIPAPassword}`);

      const response = await this.axiosInstance.post(loginUrl, formData.toString(), {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Referer': `${this.freeIPAHost}/ipa`,
        },
      });

      if (response.status !== 200) {
        throw new HttpException('FreeIPA authentication failed', HttpStatus.UNAUTHORIZED);
      }

      // Extract session cookie from response headers
      const setCookieHeader = response.headers['set-cookie'];
      if (setCookieHeader && setCookieHeader.length > 0) {
        // Store the cookie for subsequent requests
        this.sessionCookie = setCookieHeader.map(cookie => cookie.split(';')[0]).join('; ');
      }

      this.logger.log('Successfully authenticated with FreeIPA');
    } catch (error) {
      this.logger.error('FreeIPA authentication error:', error.message);
      throw new HttpException(
        `FreeIPA authentication failed: ${error.message}`,
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  /**
   * Make a JSON RPC call to FreeIPA
   */
  private async makeRPCCall(method: string, params: any[], requestId: number = 1): Promise<any> {
    try {
      const rpcUrl = `${this.freeIPAHost}/ipa/session/json`;
      
      const payload = {
        method,
        params,
        id: requestId,
        version: this.freeIPAAPIVersion,
      };

      const headers: any = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Referer': `${this.freeIPAHost}/ipa`,
        'IPA-API-Version': this.freeIPAAPIVersion,
      };

      // Add session cookie if available
      if (this.sessionCookie) {
        headers['Cookie'] = this.sessionCookie;
      }

      const response = await this.axiosInstance.post(rpcUrl, payload, { headers });

      if (response.data.error) {
        throw new HttpException(
          `FreeIPA RPC Error: ${response.data.error.message}`,
          HttpStatus.BAD_REQUEST,
        );
      }

      return response.data.result;
    } catch (error) {
      this.logger.error(`FreeIPA RPC call failed for method ${method}:`, error.message);
      throw error;
    }
  }

  /**
   * Step 1: Create user with minimum required fields
   */
  async createUser(userData: FreeIPAUserDto): Promise<any> {
    try {
      // Authenticate first
      await this.authenticate();

      // Create CN (Common Name) from first and last name
      // Trim all values to prevent FreeIPA errors about leading/trailing spaces
      const givenname = String(userData.givenname).trim();
      const sn = String(userData.sn).trim();
      const cn = `${givenname} ${sn}`.trim();

      // Step 1: Create user with minimum fields
      const createParams = [
        [userData.uid],
        {
          givenname: givenname,
          sn: sn,
          cn: cn,
          displayname: String(userData.displayname).trim(),
          userpassword: userData.userpassword,
        },
      ];

      this.logger.log(`Creating FreeIPA user: ${userData.uid}`);
      const createResult = await this.makeRPCCall('user_add', createParams, 100);
      
      this.logger.log(`User ${userData.uid} created successfully`);

      // Step 2: Update user with additional custom fields
      if (userData.tcno || userData.mail || userData.mobile || userData.personelno) {
        await this.updateUserAdditionalFields({
          uid: userData.uid,
          tcno: userData.tcno,
          cinsiyet: userData.cinsiyet,
          mym: userData.mym,
          personelno: userData.personelno,
          pozisyonadi: userData.pozisyonadi,
          sicilno: userData.sicilno,
          birimadi: userData.birimadi,
          mail: userData.mail,
          mobile: userData.mobile,
          employeetype: userData.employeetype,
          krbPasswordExpiration: "20551106115539Z"
        });
      }

      // Send Kafka message for new employee SMS notification
      if (userData.userpassword && userData.uid) {
        try {
          const smsPayload = {
            username: userData.uid,
            password: userData.userpassword,
            firstName: userData.givenname || '',
            lastName: userData.sn || '',
            phone: userData.mobile || '',
            email: userData.mail || '',
          };
          
          await this.axiosInstance.post(this.SMS_URL, smsPayload);
          this.logger.log(`Sent new employee SMS notification to Kafka for username: ${userData.uid}`);
        } catch (err) {
          this.logger.error(`Failed to send sms message for new employee: ${err.message}`, err.stack);
          // Don't throw error, just log it - we don't want to fail user creation if Kafka fails
        }
      }

      return {
        success: true,
        uid: userData.uid,
        message: 'User created successfully in FreeIPA',
        result: createResult,
      };
    } catch (error) {
      this.logger.error(`Failed to create FreeIPA user ${userData.uid}:`, error.message);
      throw new HttpException(
        `Failed to create FreeIPA user: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Step 2: Update user with additional fields (custom schema fields)
   * Trimmed because HttpException: Failed to create FreeIPA user: Failed to update FreeIPA user: FreeIPA RPC Error: invalid 'setattr': Leading and trailing spaces are not allowed                     
   */
  async updateUserAdditionalFields(updateData: FreeIPAUserUpdateDto): Promise<any> {
    try {
      // Build setattr array for custom schema fields
      // Trim all values to prevent FreeIPA errors about leading/trailing spaces
      const setattr: string[] = [];
      
      if (updateData.tcno) setattr.push(`tcno=${String(updateData.tcno).trim()}`);
      if (updateData.cinsiyet) setattr.push(`cinsiyet=${String(updateData.cinsiyet).trim()}`);
      if (updateData.mym !== undefined && updateData.mym !== null) setattr.push(`mym=${String(updateData.mym).trim()}`);
      if (updateData.personelno) setattr.push(`personelno=${String(updateData.personelno).trim()}`);
      if (updateData.pozisyonadi) setattr.push(`pozisyonadi=${String(updateData.pozisyonadi).trim()}`);
      if (updateData.sicilno) setattr.push(`sicilno=${String(updateData.sicilno).trim()}`);
      if (updateData.birimadi) setattr.push(`birimadi=${String(updateData.birimadi).trim()}`);
      if (updateData.employeetype) setattr.push(`employeetype=${String(updateData.employeetype).trim()}`);
      if (updateData.krbPasswordExpiration) setattr.push(`krbPasswordExpiration=${String(updateData.krbPasswordExpiration).trim()}`);
      // Build params object with standard fields
      const modifyParams: any = {};
      if (setattr.length > 0) {
        modifyParams.setattr = setattr;
      }
      if (updateData.mail) {
        modifyParams.mail = String(updateData.mail).trim();
      }
      if (updateData.mobile) {
        modifyParams.mobile = String(updateData.mobile).trim();
      }

      if (Object.keys(modifyParams).length === 0) {
        this.logger.log('No additional fields to update');
        return { success: true, message: 'No additional fields to update' };
      }

      // Call user_mod to update the user
      const updateParams = [[updateData.uid], modifyParams];

      this.logger.log(`Updating additional fields for user: ${updateData.uid}`);
      const updateResult = await this.makeRPCCall('user_mod', updateParams, 101);

      this.logger.log(`User ${updateData.uid} updated successfully with additional fields`);

      return {
        success: true,
        uid: updateData.uid,
        message: 'User additional fields updated successfully',
        result: updateResult,
      };
    } catch (error) {
      this.logger.error(`Failed to update FreeIPA user ${updateData.uid}:`, error.message);
      throw new HttpException(
        `Failed to update FreeIPA user: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get user information from FreeIPA
   */
  async getUser(uid: string): Promise<any> {
    try {
      await this.authenticate();
      
      const params = [[uid], {}];
      const result = await this.makeRPCCall('user_show', params, 200);

      return {
        success: true,
        user: result,
      };
    } catch (error) {
      this.logger.error(`Failed to get FreeIPA user ${uid}:`, error.message);
      throw new HttpException(
        `Failed to get FreeIPA user: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Delete user from FreeIPA
   */
  async deleteUser(uid: string): Promise<any> {
    try {
      await this.authenticate();
      
      const params = [[uid], {}];
      const result = await this.makeRPCCall('user_del', params, 300);

      return {
        success: true,
        uid,
        message: 'User deleted successfully from FreeIPA',
        result,
      };
    } catch (error) {
      this.logger.error(`Failed to delete FreeIPA user ${uid}:`, error.message);
      throw new HttpException(
        `Failed to delete FreeIPA user: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Disable user in FreeIPA
   */
  async disableUser(uid: string): Promise<any> {
    try {
      await this.authenticate();
      
      const params = [[uid], {}];
      const result = await this.makeRPCCall('user_disable', params, 400);

      this.logger.log(`User ${uid} disabled successfully`);

      return {
        success: true,
        uid,
        message: 'User disabled successfully in FreeIPA',
        result,
      };
    } catch (error) {
      this.logger.error(`Failed to disable FreeIPA user ${uid}:`, error.message);
      throw new HttpException(
        `Failed to disable FreeIPA user: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Enable user in FreeIPA
   */
  async enableUser(uid: string): Promise<any> {
    try {
      await this.authenticate();
      
      const params = [[uid], {}];
      const result = await this.makeRPCCall('user_enable', params, 500);

      this.logger.log(`User ${uid} enabled successfully`);

      return {
        success: true,
        uid,
        message: 'User enabled successfully in FreeIPA',
        result,
      };
    } catch (error) {
      this.logger.error(`Failed to enable FreeIPA user ${uid}:`, error.message);
      throw new HttpException(
        `Failed to enable FreeIPA user: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

/**
   * When the current user's isActive information is updated, this information is transmitted to n8n and n8n sends this information to n8n
   */

 async enableDisableUserN8nIntegration(uid: string, isActive: boolean): Promise<any> {
   try {
     const result = await this.axiosInstance.post(`${this.N8N_URL}FreeIpa/UserEnableDisable`, {
       username: uid,
       isActive: isActive,
     });

     if (result.data && result.data.resultcode === "200" && result.data.result === "Success") {
       this.logger.log(`Successfully enabled/disabled user ${uid} via N8N`);
       return result.data;
     } else {
       this.logger.error(`Failed to enable/disable user ${uid} via N8N. Response:`, result.data);
       throw new HttpException(
         `Failed to enable/disable user via N8N: ${result.data?.result || 'Unknown error'}`,
         HttpStatus.INTERNAL_SERVER_ERROR,
       );
     }
   } catch (error) {
     if (error instanceof HttpException) {
       throw error;
     }
     this.logger.error(`Failed to enable/disable user ${uid} via N8N:`, error.message);
     throw new HttpException(
       `Failed to enable/disable user via N8N: ${error.message}`,
       HttpStatus.INTERNAL_SERVER_ERROR,
     );
   }
 }




  /**
   * Reset user password in FreeIPA
   */
  async resetPassword(uid: string, newPassword: string): Promise<any> {
    try {
      await this.authenticate();
      
      const params = [[uid], { password: newPassword }];
      const result = await this.makeRPCCall('passwd', params, 600);

      this.logger.log(`Password reset successfully for user ${uid}`);

      return {
        success: true,
        uid,
        message: 'Password reset successfully in FreeIPA',
        result,
      };
    } catch (error) {
      this.logger.error(`Failed to reset password for FreeIPA user ${uid}:`, error.message);
      throw new HttpException(
        `Failed to reset password for FreeIPA user: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
