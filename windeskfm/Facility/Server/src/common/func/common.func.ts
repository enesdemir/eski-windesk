import { AscendingEnum } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';

export const fieldSorter = (fields, orderBy: AscendingEnum) => (a, b) =>
  fields
    .map((o) => {
      let dir = 1;
      if (orderBy === AscendingEnum.DESCANDING) {
        dir = -1;
      }
      return a[o] > b[o] ? dir : a[o] < b[o] ? -dir : 0;
    })
    .reduce((p, n) => (p ? p : n), 0);

export const customSort = (a: any, b: any) => {
  const firstName = a.name.toLowerCase();
  const secondName = b.name.toLowerCase();

  const numA = parseInt(firstName, 10);
  const numB = parseInt(secondName, 10);

  if (!isNaN(numA) && !isNaN(numB)) {
    if (numA < numB) {
      return -1;
    } else if (numA > numB) {
      return 1;
    } else {
      return 0;
    }
  } else {
    return firstName.localeCompare(secondName);
  }
};
