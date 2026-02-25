import { Injectable } from '@nestjs/common';
import { NotificationModelClass } from './model/notification.model';

@Injectable()
export class NotificationRepository extends NotificationModelClass {}