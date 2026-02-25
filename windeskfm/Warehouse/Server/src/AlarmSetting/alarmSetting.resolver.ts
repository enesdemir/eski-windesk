import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Public, Resource } from 'nest-keycloak-connect';
import { AlarmSettingService } from './services/alarmSetting.service';
import { CreateAlarmSettingInput } from 'src/graphql/gql-types';

@Resolver()
export class AlarmSettingResolver {
  constructor(private readonly alarmSettingService: AlarmSettingService) {}

  private extractErrorMessage(err: any, defaultMessage: string): string {
    if (err?.errors?.message?.response?.data?.message) {
      return err.errors.message.response.data.message;
    }
    if (typeof err?.errors?.message === 'string') {
      return err.errors.message;
    }
    if (typeof err?.message === 'string') {
      return err.message;
    }
    if (typeof err === 'string') {
      return err;
    }
    return defaultMessage;
  }

  @Resource('AlarmSetting')
  @Public()
  @Mutation('createAlarmSetting')
  async createAlarmSetting(
    @Args('input') input: CreateAlarmSettingInput,
    @Context() context,
  ) {
    try {
      const { headers } = context.req;

      const result = await this.alarmSettingService.createAlarmSetting(
        input,
        headers,
      );
      const returnValues = {
        data: result.alarmSettings[0],
        success: true,
        message: 'AlarmSetting created successfully',
        statusCode: 200,
      };
      return returnValues;
    } catch (err) {
      console.log('err', err);
      return {
        data: null,
        success: false,
        message: this.extractErrorMessage(err, 'AlarmSetting creation FAILED'),
        statusCode: -1,
      };
    }
  }
  // @Resource('AlarmSetting')
  // @Public()
  // @Mutation('test')
  // async test(
  //   @Args('input')
  //   input: {
  //     assetReferenceId: string;
  //     assetName: string;
  //     warehouseUid: string;
  //   },
  //   @Context() context,
  // ) {
  //   try {
  //     const result = await this.alarmSettingService.checkStockThreshold(input);
  //   } catch (err) {
  //     console.log('err', err);
  //   }
  // }
}
