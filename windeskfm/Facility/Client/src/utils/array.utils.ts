export const uniqArray = <T>(arr?: Array<T | null | undefined>): T[] | undefined => {
  if (!arr) return undefined;
  if (arr.length === 0) return [];
  return Array.from(new Set(arr.filter((value): value is T => value !== null && value !== undefined)));
};
