import { generateUuid } from '../utils/utility-functions';
import {
  convertStringToLocalDateTime,
  getUTCCurrentDate,
} from '../../common/utils/utility-functions';
import { LocalDateTime } from '../../gql-types';

export abstract class BaseObject {
  isActive = true;
  isDeleted = false;
  isCanceled = false;
  canDelete = true;
  canDisplay = true;
  key: string = generateUuid();
  createdAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
  updatedAt: LocalDateTime = convertStringToLocalDateTime(getUTCCurrentDate());
}
