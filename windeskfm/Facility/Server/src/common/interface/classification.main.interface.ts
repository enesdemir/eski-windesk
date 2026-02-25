export interface ClassficationMainInterface<T> {
    update(id: string,label:string[], data: T | any, realm:string, language:string): any;
    create(data: T | any, realm:string, language:string): any;
    findOneByRealm( realm: string, language: string): any;
    delete(id: string,label:string[], realm:string, language:string): any;
    changeNodeBranch(id: string, target_parent_id: string,label:string[],labelTarget:string[], realm:string, language:string): any;
    findOneNodeByKey(key: string,label:string[], realm:string, language:string): any;
    findOneFirstLevelByRealm(label: string[], realm: string, language:string): any;
    findChildrenByFacilityTypeNode(language: string, realm: string, typename: string): any;
  }
  