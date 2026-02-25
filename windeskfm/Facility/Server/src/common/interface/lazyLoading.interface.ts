export interface LazyLoadingInterface {
  loadByKey(
    key: string,
    leafType: string,
    rootFilters: object,
    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[],
    header,
  ): any;
 
  loadByLabel(
    label: string,
    rootFilters: object,
    leafType: string,

    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[],
    header
  ): any;

  loadByLabelAndIds(
    label: string,
    rootFilters: object,
    leafType: string,

    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[],
    header,
    parentIds: number[],
  ): any;
  
  loadByPath(
    path: string[],
    label: string,
    leafType: string,
    rootFilters: object,
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_parent: string[],
    excluded_labels_for_children: string[],
  );
  loadClassification(key: string, label: string[], header): any;
  getClassificationRootAndChildrenByLanguageAndRealm(realm: string, language: string): any;
  loadClassificationWithPath(path: string[], realm: string, language: string): any;
  loadClassificationByIsActive(key: string, label: string[], header, isActive: boolean): any;
  getClassificationRootAndChildrenByLanguageAndRealmAndIsActive(
    realm: string,
    language: string,
    isActive: boolean,
  ): any;
  loadClassificationWithPathByIsActive(path: string[], realm: string, language: string, isActive: boolean): any;
}
