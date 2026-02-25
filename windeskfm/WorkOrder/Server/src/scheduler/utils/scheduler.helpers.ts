import * as moment from 'moment';
import { PreviewOccurrenceUnit } from '../constants/scheduler.status.enum';
// import TurkeyPublicHoliday from 'turkish-holidays-lib/dist';
const Holidays = require('date-holidays');

export function* chunks(arr, n) {
  for (let i = 0; i < arr.length; i += n) {
    yield arr.slice(i, i + n);
  }
}
export function nthWeekdayOfMonth(weekday, n, date, startDate) {
  if (startDate > date) return null;
  if (n === 0) return null;
  let count = 0;
  const passedDate = new Date(date);
  let currentDate = new Date(startDate);
  const currentDateMonth = currentDate.getMonth();
  console.log('the logg', passedDate.getMonth(), currentDateMonth);
  if (passedDate.getMonth() !== currentDateMonth) currentDate = new Date(passedDate.setDate(1));
  while (true) {
    if (currentDate.getDay() === weekday - 1) {
      if (++count === n) {
        break;
      }
    }
    currentDate.setDate(currentDate.getDate() + 1);
  }
  if (currentDate.getMonth() !== date.getMonth()) return nthWeekdayOfMonth(weekday, n - 1, date, startDate);
  // Return the date of the nth weekday.
  return currentDate;
}

export function nthWeekdayOfMonth2(weekday, n, date, startDate, endDate) {
  if (startDate > date) return null;

  const firstDayOfWeek = date.getDay() + 1;
  const firstOccurrenceDay = 1 + ((weekday - firstDayOfWeek + 7) % 7);

  // nth haftanın gününü hesaplama
  let targetDay = firstOccurrenceDay + (n - 1) * 7;

  let targetDate = new Date(date);
  targetDate.setDate(targetDay);

  if(targetDate.getMonth() !== date.getMonth()){
    targetDate = new Date(date);
    targetDate.setDate(targetDay - 7);
  }

  if(targetDate > endDate){
    return null;
  }

  return targetDate;
}

export const getDateDiff = (date, subtractValue, subtractUnit, operation = 'SUBTRACT'): Date => {
  return new Date(
    moment(date)
      .subtract(subtractValue?.low ?? subtractValue, subtractUnit)
      .toDate(),
  );
};

export const scheduleValueUnitToMs = (unit, value) => {
  switch (unit) {
    case PreviewOccurrenceUnit.MINUTE:
      return value * 60000;
    case PreviewOccurrenceUnit.HOUR:
      return value * 3.6e6;
    case PreviewOccurrenceUnit.DAY:
      return value * 8.64e7;
    case PreviewOccurrenceUnit.MONTH:
      return value * 2.628e9;
  }
};
export const isWeekend = (date: any): boolean => {
  const dateObj = new Date(date);
  //%6(Sunday) and 6%6 (Saturday) both have a 0 modulus
  return !!(dateObj.getDay() % 6 == 0);
};

export const isHoliday = (date: any): boolean => {
  const hd = new Holidays('TR');
  const _date = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const isHoliday = hd.isHoliday(_date) && hd.isHoliday(_date).length > 0
  // const turkeyHolidays = new TurkeyPublicHoliday();
  // const _date = new Date(date.getFullYear(), date.getMonth(), date.getDate()+1);
  // const isHoliday = turkeyHolidays.isPublicHoliday(_date2);

  return isHoliday;
};

export const getNextWorkingDay = (date: any): Date => {
  let dateObj = new Date(date);
  while (isWeekend(dateObj) || isHoliday(dateObj)) {
    dateObj = new Date(dateObj.setDate(dateObj.getDate() + 1));
  }
  return dateObj;
};

export const removeHolidaysFromDateRange = (dates: Date[]): Date[] => {
  return dates.filter((date) => {
    console.log(!isHoliday(date));
    // console.log(new TurkeyPublicHoliday().publicHolidays(2024));
    return !isHoliday(date);
  });
};
export const removeWeekendsFromDateRange = (dates: Date[]): Date[] => {
  return dates.filter((date) => {
    return !isWeekend(date);
  });
};
export const removeVacationsFromDateRange = (dates: Date[]): Date[] => {
  return dates.filter((date) => !isHoliday(date) && !isWeekend(date));
};
