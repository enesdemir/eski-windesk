export interface ListClassificationInterface<T> {
  findLazyLoadingRoot(data: T | any, header): any;
  findClassificationFirstLevelNodes(data: T | any, header:string);
  getPath(data: T | any, header:string): any;
  getPathFilterByIds(data: T | any, header:string): any;
  findClassificationsOneLevel(header)
  findRootByRealm(label: string, header)
} 
