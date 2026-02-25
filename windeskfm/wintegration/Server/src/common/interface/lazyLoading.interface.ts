import { IdentifierLabelDto } from "../commonDto/identifier.label.dto";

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
    label: string[],
    leafType: string,
    rootFilters: object,
    childerenFilters: object,
    childrensChildFilter: object,
    excluted_labels_for_children: string[],
    header,
  ): any;
  loadByPath(
    path: string[],
    label: string[],
    leafType: string,
    rootFilters: object,
    childerenFilters: object,
    childrensChildFilter: object,
    excluded_labels_for_parent: string[],
    excluded_labels_for_children: string[],
  );
  loadClassification(keylabel: IdentifierLabelDto, header): any;
  getClassificationRootAndChildrenByLanguageAndRealm(realm: string, language: string): any;
  loadClassificationWithPath(path: IdentifierLabelDto[], realm: string, language: string): any;
  loadClassificationByIsActive(keylabel: IdentifierLabelDto, header, isActive: boolean): any;
  getClassificationRootAndChildrenByLanguageAndRealmAndIsActive(
    realm: string,
    language: string,
    isActive: boolean,
  ): any;
  loadClassificationWithPathByIsActive(path: IdentifierLabelDto[], realm: string, language: string, isActive: boolean): any;
}
