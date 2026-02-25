import { BaseWorkOrderObject, BaseWorkOrderObjectOgm } from 'src/common/baseobject/base.workorder.object';

export class CronJobs extends BaseWorkOrderObjectOgm {
  name: string= 'CronJobs';
  canDelete = false;
}
