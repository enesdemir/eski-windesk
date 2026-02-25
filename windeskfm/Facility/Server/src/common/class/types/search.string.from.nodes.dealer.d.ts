export type searchStringInTreeParams = {
  rootNodeId: number;
  rootFilters: { [key: string]: any };
  rootLabels: string[];
  childrenLabels: string[];
  childrenFilters: { [key: string]: any };
  childrenExcludedLabels: string[];
  relationName: RelationName;
  relationFilters: { [key: string]: any };
  relationDepth: number | '';
  neo4jQuery: PaginationParams;
  searchString: string;
  fields?: string[] = [];
};
