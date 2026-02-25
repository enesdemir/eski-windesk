import { AscendingEnum } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import * as moment from 'moment';
import 'moment-timezone';

export const getUniqObjectArrByKey = (key: string, array: [any]) => {
  return [...new Map(array.map((item) => [item[key], item])).values()];
};

export function getCurrentTime() {
  return moment().toISOString(true);
}

export const fieldSorter = (fields: string[], orderBy: AscendingEnum, locale: string) => (a, b) =>
  fields
    .map((o) => {
      if (orderBy === AscendingEnum.ASCENDING) {
        return a[o].localeCompare(b[o], locale);
      } else {
        return b[o].localeCompare(a[o], locale);
      }
    })
    .reduce((p, n) => (p ? p : n), 0);

export function getCurrentTimeForTimeZone(timezone: string) {
  return moment.tz(moment(), timezone)?.toISOString(true)?.slice(0, -6);
}
