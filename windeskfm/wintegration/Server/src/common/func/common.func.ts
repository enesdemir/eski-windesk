import { AscendingEnum } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';

export const fieldSorter = (fields, orderBy: AscendingEnum, locale: string) => (a, b) =>
  fields
    .map((o) => {
      if (orderBy === AscendingEnum.ASCENDING) {
        return a[o].localeCompare(b[o], locale);
      } else {
        return b[o].localeCompare(a[o], locale);
      }
    })
    .reduce((p, n) => (p ? p : n), 0);

export function encriptForBase64(username, password) {
  let buff1 = Buffer.from(username + ':' + password);
  let base64data = buff1.toString('base64');

  base64data = 'Basic ' + base64data;

  return base64data;
}

export function getKeyByValue(enumName, value: string) {
  const indexOfS = Object.values(enumName).indexOf(value);

  const key = Object.keys(enumName)[indexOfS];

  const test = key.split('_');
  const key_with_space = test.join(' ');

  return key_with_space;
}

export function cleanObject(obj) {
  const filteredEntries = Object.entries(obj).filter(
    ([key, value]) => value !== null && value !== undefined && value !== '',
  );
  return Object.fromEntries(filteredEntries);
}
