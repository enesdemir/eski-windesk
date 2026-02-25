import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { SchedulerService } from './scheduler.service';
import { CreateSchedulerInput } from 'src/graphql/gql-types';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { Roles } from 'nest-keycloak-connect';
import { SubRoles } from 'src/common/const/roles.enum';

@Resolver()
export class SchedulerResolver {
  constructor(private readonly schedulerService: SchedulerService) {}
  @Roles({ roles: [SubRoles.CreateMaintenance,SubRoles.CreateSupportServices] })
  @Mutation('createScheduler')
  addChecksToMaintenanceNodes(
    @Args('createSchedulerInput') createSchedulerInput: CreateSchedulerInput,
    @Context() context,
  ) {
    const { headers } = context.req;

    if (createSchedulerInput?.maintenancePlan?.labels?.includes(Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN)) {
      return this.schedulerService.createMaintenanceScheduler(createSchedulerInput, headers);
    } else {
      return this.schedulerService.createSupportScheduler(createSchedulerInput, headers);
    }
  }
  @Roles({ roles: [SubRoles.UpdateMaintenance] })
  @Mutation('cancelATaskScheduler')
  async cancelAnScheduler(@Args('schedulerId') schedulerId: number, @Context() context) {
    const { headers } = context.req;
    await this.schedulerService.cancelAnScheduler(schedulerId);
    return {
      message: 'Success',
      status: 200,
    };
  }
  @Roles({ roles: [SubRoles.UpdateSupportServices] })
  @Mutation('cancelASupportTaskScheduler')
  async cancelASupportScheduler(@Args('schedulerId') schedulerId: number, @Context() context) {
    const { headers } = context.req;
    await this.schedulerService.cancelAnSchedulerForSupport(schedulerId);
    return {
      message: 'Success',
      status: 200,
    };
  }
  @Roles({ roles: [SubRoles.UpdateMaintenance] })
  @Mutation('rescheduleMaintenanceTask')
  async rescheduleMaintenanceTask(
    @Args('rescheduleMaintenanceTaskInputs')
    rescheduleMaintenanceTaskInputs: {
      schedulerId: number;
      dateTime: string;
      timezone: string;
    },
    @Context() context,
  ) {
    const { headers } = context.req;
    await this.schedulerService.updateTaskSubSchedulerDate(rescheduleMaintenanceTaskInputs);
    return {
      message: 'Success',
      status: 200,
    };
  }
  @Roles({ roles: [SubRoles.UpdateSupportServices] })
  @Mutation('rescheduleSupportTask')
  async rescheduleSupportTask(
    @Args('rescheduleSupportTaskInputs')
    rescheduleSupportTaskInputs: {
      schedulerId: number;
      dateTime: string;
      timezone: string;
    },
    @Context() context,
  ) {
    const { headers } = context.req;
    await this.schedulerService.updateTaskSubSchedulerDateForSupport(rescheduleSupportTaskInputs);
    return {
      message: 'Success',
      status: 200,
    };
  }
  @Roles({ roles: [SubRoles.ReadMaintenance,SubRoles.ReadSupportServices] })
  @Query('evaluateSchedulerOccurrenceDates')
  evaluateSchedulerOccurrenceDates(
    @Args('createSchedulerInput') createSchedulerInput: CreateSchedulerInput,
    // @Context() context,
  ) {
    console.log(createSchedulerInput);
    return this.schedulerService.evaluateSchedulerOccurrenceDates(createSchedulerInput);
  }
}
