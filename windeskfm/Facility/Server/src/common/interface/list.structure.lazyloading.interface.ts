export interface ListStructureInterface<T> {
  findLazyLoadingRoot(data: T | any, header): any;
  findStructureFirstLevelNodes(data: T | any, header:string);
  getPath(data: T | any, header:string): any;
  getPathFilterByIds(data: T | any, header:string): any;
  findStructuresOneLevel(data: T | any, header)
} 
