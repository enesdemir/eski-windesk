import { AscendingEnum } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import * as moment from 'moment';
import neo4j from 'neo4j-driver';
import 'moment-timezone';
import { DateTime } from 'src/graphql/gql-types';


function convertStringToLocalDateTime(localDateTime: string) {
  return neo4j.types.LocalDateTime.fromStandardDate(new Date(localDateTime));
}
function convertStringToDateTime(dateTime: string) {
  return neo4j.types.DateTime.fromStandardDate(new Date(dateTime));
}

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

export function object1Object2Intersection(object1, object2): object {
  Object.entries(object1).forEach((element) => {
    if (!object2[element[0]]) {
      delete object1[element[0]];
    } else {
      object2[element[0]]['value'] = object1[element[0]];
    }
  });
  Object.entries(object2).forEach((element) => {
    if (!object1[element[0]]) {
      delete object2[element[0]];
    }
  });
  return object2;
}

export function isValidDateTime(dateTimeString) {
  const regex1 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[\+\-]\d{2}:\d{2})?$/;
  const regex2 = /^[A-Za-z]{3} [A-Za-z]{3} \d{2} \d{4} \d{2}:\d{2}:\d{2} GMT[+-]\d{4} \(GMT[+-]\d{2}:\d{2}\)$/;
  if (!regex1.test(dateTimeString) && !regex2.test(dateTimeString)) {
    return false;
  }
  const date = new Date(dateTimeString);
  return !isNaN(date.getTime());
}

//LocalDateTime formatında string döndürür
export function convertDateTimeToOtherTimeZone(dateTime, newTimezone: string, timezone?: string) {
  return dateTime?.toString()?.split('+')?.length > 1
    ? moment.tz(dateTime, newTimezone)?.toISOString(true)?.slice(0, -6)
    : dateTime?.toString()?.endsWith('Z')
    ? moment.tz(dateTime, newTimezone)?.toISOString(true)?.slice(0, -6)
    : timezone
    ? moment.tz(dateTime, timezone).tz(newTimezone, false)?.toISOString(true)?.slice(0, -6)
    : moment.tz(dateTime, newTimezone)?.toISOString(true)?.slice(0, -6); // tarih stringinde timezone yoksa new time zone kabul edilir.  (atamer)
}

//DateTime formatında string döndürür
export function convertDateTimeToOtherTimeZoneAsDateTime(dateTime, newTimezone: string, timezone?: string) {
  return dateTime?.toISOString()?.split('+').length > 1
    ? moment.tz(dateTime, newTimezone)?.toISOString(true)
    : dateTime?.toString()?.endsWith('Z')
    ? moment.tz(dateTime, newTimezone)?.toISOString(true)
    : timezone
    ? moment.tz(dateTime, timezone)?.tz(newTimezone, false)?.toISOString(true)
    : moment.tz(dateTime, newTimezone)?.toISOString(true); // tarih stringinde timezone yoksa new time zone kabul edilir.  (atamer)
}

//Object in tüm tarih zaman elemanlarını  LocalDateTime tipine dönüştürür
export function convertDateTimesInObjectToOtherTimeZone(obj: any, newTimezone: string, timezone?: string) {
  if (typeof obj === 'object' && obj !== null) {
    if (Array.isArray(obj)) {
      obj.forEach((item) => {
        if (timezone) {
          convertDateTimesInObjectToOtherTimeZone(item, newTimezone, timezone);
        } else {
          convertDateTimesInObjectToOtherTimeZone(item, newTimezone);
        }
      });
    } else {
      for (let key in obj) {
        if (isValidDateTime(obj[key])) {
          let comingDate = new Date(obj[key]).toISOString();
          obj[key] =
            comingDate?.split('+').length > 1
              ? convertStringToLocalDateTime(moment.tz(comingDate, newTimezone)?.toISOString(true)?.slice(0, -6))
              : comingDate?.endsWith('Z')
              ? convertStringToLocalDateTime(moment.tz(comingDate, newTimezone)?.toISOString(true)?.slice(0, -6))
              : timezone
              ? convertStringToLocalDateTime(
                  moment.tz(comingDate, timezone).tz(newTimezone, false)?.toISOString(true).slice(0, -6),
                )
              : convertStringToLocalDateTime(moment.tz(comingDate, newTimezone)?.toISOString(true)?.slice(0, -6)); // tarih stringinde timezone yoksa newtimezone kabul edilir.  (atamer)
        }
      }

      // if (isValidDateTime(obj[key]?.toString())) {

      //     obj[key] =
      //     obj[key]?.toString()?.split('+').length > 1 ? convertStringToLocalDateTime(moment.tz(obj[key]?.toString(), newTimezone)?.toISOString(true)?.slice(0, -6)) :
      //     obj[key]?.toString()?.endsWith('Z') ? convertStringToLocalDateTime(moment.tz(obj[key]?.toString(), newTimezone)?.toISOString(true)?.slice(0, -6)) :
      //     timezone ? convertStringToLocalDateTime(moment.tz(obj[key]?.toString(), timezone).tz(newTimezone, false)?.toISOString(true).slice(0, -6)) :
      //     convertStringToLocalDateTime(moment.tz(obj[key]?.toString(), newTimezone)?.toISOString(true)?.slice(0, -6))  // tarih stringinde timezone yoksa newtimezone kabul edilir.  (atamer)

      // }
    }
  }
}

//LocalDateTime formatında string döndürür
export function getCurrentTimeForTimeZone(timezone: string) {
  return moment.tz(moment(), timezone)?.toISOString(true)?.slice(0, -6);
}
//DateTime formatında string döndürür
export function getCurrentTimeForTimeZoneDateTime(timezone: string) {
  return moment.tz(moment(), timezone)?.toISOString(true);
}

export function convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZone(obj: any) {
  if (typeof obj === 'object' && obj !== null) {
    if (Array.isArray(obj)) {
      obj.forEach((item) => {
        convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZone(item);
      });
    } else {
      for (let key in obj) {
        if (isValidDateTime(obj[key]?.toString())) {
          let x = moment
            .tz(obj[key]?.toString(), 'UTC')
            .tz(Intl.DateTimeFormat().resolvedOptions().timeZone, false)
            ?.toISOString(true);
          obj[key] = x;
        }
      }
    }
  }
}

export function convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZoneAsFormatted(date) {
  let x = moment
  .tz(date, 'UTC')
  .tz(Intl.DateTimeFormat().resolvedOptions().timeZone, false)
  ?.toISOString(true);
  return x
}

export function convertDbUTCLocalDateTimeToDatetimeForATimeZone(obj: any, timeZone: string) {
  if (typeof obj === 'object' && obj !== null) {
    if (Array.isArray(obj)) {
      obj.forEach((item) => {
        convertDbUTCLocalDateTimeToDatetimeForATimeZone(item, timeZone);
      });
    } else {
      for (let key in obj) {
        if (isValidDateTime(obj[key]?.toString())) {
          let x = moment.tz(obj[key]?.toString(), 'UTC').tz(timeZone, false).toISOString(true);
          obj[key] = x;
        }
      }
    }
  }
}

//________________________________________________________________________________________________
export function getTimeZoneOffset(timeZone) {
  // Geçerli tarihi al
  const now = new Date();
  // UTC saatini alın
  const utcDate = new Date(now.toLocaleString('en-US', { timeZone: 'UTC' }));
  // Belirtilen zaman diliminde yerel saati alın
  const localDate = new Date(now.toLocaleString('en-US', { timeZone: timeZone }));
  // Saat farkını dakika cinsinden hesapla
  const offset = (localDate.getTime() - utcDate.getTime()) / 60000;
  // Farkı saat cinsine çevir ve döndür
  return Math.round((offset / 60) * 100) / 100; // Yüzde hassasiyetle yuvarla
}
// // Kullanım örneği:
// const timeZone = 'Turkey';
// const offset = getTimeZoneOffset(timeZone);
// console.log(`UTC ile ${timeZone} arasındaki fark: ${offset} saat`);
//________________________________________________________________________________________________

export function toUTCLocalDateTime(dateTime: string) {
  return convertStringToLocalDateTime(moment.tz(dateTime, 'UTC')?.toISOString(true)?.slice(0, -6));
}

export async function basicAuth(auth: string) {
    try { 
     if (!auth) {
      throw new Error('auhtecation error');
     }
    const parts = auth.trim().split(/\s+/);
    if (parts.length !== 2 || parts[0].toLowerCase() !== 'basic') {
       throw new Error('auhtecation error');
    }
    const decoded = Buffer.from(parts[1], 'base64').toString('utf-8');
    const idx = decoded.indexOf(':');
    if (idx === -1) {
      throw new Error("auhtecation error");
    }
    const username = decoded.split(":")[0];
    const password = decoded.split(":")[1];

    const fetch = require('node-fetch');
      const response = await fetch(`${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'password',
        client_id: process.env.KEYCLOAK_CLIENT_ID,
        client_secret: process.env.KEYCLOAK_CLIENT_SECRET,
        username: username,
        password: password
      })
    });
    
    if (response.ok)
     {
       const autData = await response.json();
      return autData
    } else {      
       throw new Error("auhtecation error");;
      }

   }
   catch (error){
     const e = error?.message;
     throw new Error(e || 'Unknown error');
   }

}
export function  convertToLocalDateTimeString(date: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  nanosecond: number;
}) {
  const pad = (num: number, size: number = 2) => num.toString().padStart(size, '0');
  const milliseconds = Math.floor(date.nanosecond / 1_000_000);

  return `${pad(date.year, 4)}-${pad(date.month)}-${pad(date.day)}T${pad(date.hour)}:${pad(date.minute)}:${pad(date.second)}.${pad(milliseconds, 3)}`;
}