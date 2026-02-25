import env from "@env";
import moment from "moment-timezone";

interface DateComponent {
  low: number;
  high: number;
}

interface DateObject {
  year: DateComponent;
  month: DateComponent;
  day: DateComponent;
  hour: DateComponent;
  minute: DateComponent;
  second: DateComponent;
  nanosecond: DateComponent;
}

export function convertServerLocalDateTime(dateTime: string, timezone: string): Date {
  const convertedDate = moment
    .tz(dateTime, "UTC")
    .tz(env?.VITE_API_SERVER_TIMEZONE ?? "UTC", true) // server timezone, UTC by default
    .tz(timezone, false) // timezone to be converted to
    .toISOString(true)
    .slice(0, -6);

  return new Date(convertedDate);
}

export const convertToUTCWithoutMutatingHours = (dateTime: any): string => {
  return moment(dateTime)
    .tz("UTC", true) // server timezone, UTC by default
    .toISOString(true);
};

// General graphql den elde edilen tarihlerin task timezonu'na göre local tarih ve saatine dönüştürülmesi time zone'lu (listelerde gösterim için)
export const convertToLocalDateTimeFromUTCShowTimeZone = (dateTime: string, timeZone: string) => {
  if (dateTime !== null && dateTime !== undefined && timeZone !== null && timeZone !== undefined) {
    const formattedDateWithTimeZone = moment.utc(dateTime).tz(timeZone);
    const offset = formattedDateWithTimeZone.format('Z');
    const offsetFormatted = offset.replace(':00', '');
    return formattedDateWithTimeZone.format(`DD.MM.YYYY HH:mm:ss ${offsetFormatted}`);
  }
}

// General graphql den elde edilen tarihlerin task timezonu'na göre local tarih ve saatine dönüştürülmesi (listelerde gösterim için)
export const convertToLocalDateTimeFromUTC = (dateTime: string, timeZone: string, isShowHour: boolean = true) => {
  if (dateTime !== null && dateTime !== undefined && timeZone !== null && timeZone !== undefined) {
    const formattedDateWithTimeZone = moment.utc(dateTime).tz(timeZone);

    if (isShowHour) {
      return formattedDateWithTimeZone.format("DD.MM.YYYY HH:mm:ss");
    } else {
      return formattedDateWithTimeZone.format("DD.MM.YYYY");
    }
  }
}

// General graphql den elde edilen tarihlerin task timezonu'na göre local saate dönüştürülmesi 
export const convertToLocalDateTimeFromUTCShowOnlyTime = (dateTime: string, timeZone: string) => {
  if (dateTime !== null && dateTime !== undefined && timeZone !== null && timeZone !== undefined) {
    const formattedDateWithTimeZone = moment.utc(dateTime).tz(timeZone);
    return formattedDateWithTimeZone.format("HH:mm");
  }
}

// General graphql den elde edilen tarihlerin task timezonu'na göre local tarih ve saatine dönüştürülmesi (Calendar component için)
export const convertToLocalDateTimeFromUTCForCalendar = (dateTime: string, timeZone: string) => {
  if (dateTime !== null && dateTime !== undefined && timeZone !== null && timeZone !== undefined) {
    const formattedDateWithTimeZone = moment.utc(dateTime).tz(timeZone);
    return new Date(formattedDateWithTimeZone.format("YYYY-MM-DDTHH:mm:ss"));
  }
}

// Eğer local tarih object olarak gelirse bu fonksiyon kullanılabilir
export const convertToLocalDateTimeFromUTCObjectTime = (dateObject: DateObject): string => {
  // UTC zamanında bir moment nesnesi oluştur
  const date = moment.utc({
    year: dateObject.year.low,
    month: dateObject.month.low - 1, // Aylar 0 tabanlıdır
    day: dateObject.day.low,
    hour: dateObject.hour.low,
    minute: dateObject.minute.low,
    second: dateObject.second.low
  });

  return date.tz(Intl.DateTimeFormat().resolvedOptions().timeZone).format('DD.MM.YYYY HH:mm');
}

export const convertToUTCDateTime = (dateTime: string, timeZone: string) => {
  if (dateTime !== null && dateTime !== undefined && timeZone !== null && timeZone !== undefined) {
    const formattedDateWithTimeZone = moment(dateTime).tz(timeZone);
    return formattedDateWithTimeZone.utc().format("YYYY-MM-DDTHH:mm:ss");
  }
}

// Returns current UTC time as 'YYYY-MM-DDTHH:mm:ss.SSS000000' (LocalDateTime type)
export function getCurrentUTCLocalDateTimeString(): string {
  const d = new Date();
  const pad = (n: number, z = 2) => ("00" + n).slice(-z);
  return (
    d.getUTCFullYear() +
    "-" + pad(d.getUTCMonth() + 1) +
    "-" + pad(d.getUTCDate()) +
    "T" + pad(d.getUTCHours()) +
    ":" + pad(d.getUTCMinutes()) +
    ":" + pad(d.getUTCSeconds()) +
    "." + pad(d.getUTCMilliseconds(), 3) + "000000"
  );
}

