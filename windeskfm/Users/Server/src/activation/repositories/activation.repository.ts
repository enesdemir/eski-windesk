import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { ActivationModelClass } from '../model/activation.model';
import * as jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ActivationRepository extends ActivationModelClass {
  private readonly secretKey: string;

  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
    this.secretKey = process.env.KEYCLOAK_CLIENT_SECRET;
  }

  async createActivation(data: any) {
    try {
      const deepLink = 'windeskfm://';
      const uid = uuidv4();
      const now = new Date();
      const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);

      const payload = {
        uid,
        userId: data.userId,
        customer: data.customer,
        customerStage: data.customerStage,
        timestamp: now.getTime(),
        expiresAt: expiresAt.getTime(),
      };

      const hash = jwt.sign(payload, this.secretKey);

      const formattedExpiresAt = expiresAt.toISOString();

      const userModel = this.ogm.model('User');
      const foundUser = await userModel.find({
        where: {
          referenceId: data.userId,
          isDeleted: false,
        },
      });

      if (!foundUser || foundUser.length === 0) {
        throw new Error(`User not found with referenceId: ${data.userId}`);
      }

      // Check for existing activation keys and mark them as deleted
      const existingActivationKeys = await this.ActivationKeyModel.find({
        where: {
          user: {
            referenceId: data.userId,
          },
          isDeleted: false,
        },
      });

      if (existingActivationKeys && existingActivationKeys.length > 0) {
        console.log('Found existing activation keys, marking them as deleted:', existingActivationKeys);

        // Mark all existing activation keys as deleted
        await this.ActivationKeyModel.update({
          where: {
            user: {
              referenceId: data.userId,
            },
            isDeleted: false,
          },
          update: {
            isDeleted: true,
            updatedAt: now.toISOString(),
          },
        });
      }

      const result = await this.ActivationKeyModel.create({
        input: [
          {
            uid,
            hash,
            customer: data.customer,
            customerStage: data.customerStage,
            expiresAt: formattedExpiresAt,
            isUsed: false,
            isDeleted: false,
            phoneNumber: data.phoneNumber,
            user: {
              connect: [
                {
                  where: {
                    node: {
                      referenceId: data.userId,
                    },
                  },
                  edge: {
                    isDeleted: false,
                    updatedAt: now.toISOString(),
                  },
                },
              ],
            },
          },
        ],
      });

      if (!result?.activationKeys?.[0]) {
        throw new Error('Failed to create activation record');
      }

      const createdActivation = result.activationKeys[0];
      console.log('Created Activation:', JSON.stringify(createdActivation, null, 2));

      // Send SMS with activation key
      try {
        const smsResponse = await fetch(process.env.SMS_SERVICE_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phoneNumber: data.phoneNumber,
            content: `Your activation code is: ${`${deepLink}${hash}`}. This code will expire in 5 minutes.`,
          }),
        });

        if (!smsResponse.ok) {
          console.error('Failed to send SMS:', await smsResponse.text());
          // Don't throw error here, just log it since activation was created successfully
        }
      } catch (smsError) {
        console.error('SMS sending error:', smsError);
        // Don't throw error here, just log it since activation was created successfully
      }

      return {
        hash,
        ...createdActivation,
      };
    } catch (error) {
      console.error('Create Activation Error:', {
        error: error.message,
        stack: error.stack,
        data,
      });
      throw new Error('Failed to create activation key');
    }
  }

  async verifyActivation(activationCode: string) {
    try {
      const payload = jwt.decode(activationCode) as any;
      console.log('payloadhash', payload);
      // OGM query yapısı
      const result = await this.ActivationKeyModel.update({
        where: {
          hash: activationCode,
          isUsed: false,
          isDeleted: false,
        },
        update: {
          isUsed: true,
          isDeleted: true,
        },
      });

      if (!result?.activationKeys?.[0]) {
        throw new Error('Invalid or expired activation code');
      }

      // Süre kontrolü
      if (Date.now() > payload.expiresAt) {
        console.log('payloadhashpayloadhashexpired');
        throw new Error('Activation code has expired');
      }
      return {
        customer: payload.customer,
        customerStage: payload.customerStage,
        userId: payload.userId,
        timestamp: payload.timestamp,
      };
    } catch (error) {
      throw new Error('Invalid activation code');
    }
  }

  async invalidateActivation(uid: string) {
    try {
      const result = await this.ActivationKeyModel.update({
        where: { uid },
        update: {
          isDeleted: true,
        },
      });

      if (result.activationKeys.length === 0) {
        throw new Error('Activation key not found');
      }

      return result.activationKeys[0];
    } catch (e) {
      throw e;
    }
  }

  async getUserActivations(userId: string) {
    try {
      const result = await this.ActivationKeyModel.find({
        where: {
          user: {
            uid: userId,
          },
          isDeleted: false,
        },
      });

      return result;
    } catch (e) {
      throw e;
    }
  }

  private async loadEnvironmentConfig(environmentName: string) {
    // Burada gerçek bir servis çağrısı yapılabilir
    return {
      name: environmentName,
      apiUrl: `https://api.${environmentName.toLowerCase()}.example.com`,
      settings: {
        timeout: 30000,
        retryCount: 3,
      },
    };
  }
}
